/**
 * Servicio mejorado para interactuar con Google Sheets API
 */

// URL del Google Apps Script (Web App)
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzXemf2oE50TBb2-W-EZhce-kadIcneYm6uZ0PSIj17c_RdI_T_vMon4TMi7gWqXCxw/exec';

/**
 * Enviar mensaje de contacto a Google Apps Script
 */
export const sendContactMessage = async (messageData) => {
  console.log('📤 Preparando envío de mensaje:', messageData);

  if (!messageData.name || !messageData.email || !messageData.message) {
    throw new Error('Faltan campos obligatorios');
  }

  const dataToSend = {
    name: messageData.name.trim(),
    email: messageData.email.trim(), 
    phone: messageData.phone?.trim() || '',
    message: messageData.message.trim(),
    timestamp: new Date().toISOString()
  };

  try {
    console.log('🌐 Enviando petición JSON a:', GOOGLE_APPS_SCRIPT_URL);

    const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json' // 👈 importante
      },
      body: JSON.stringify(dataToSend)
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }

    const result = await response.json();
    console.log('✅ Respuesta del servidor:', result);

    return {
      success: result.success !== false,
      message: result.message || 'Mensaje enviado correctamente',
      data: dataToSend
    };

  } catch (error) {
    console.error('❌ Error en sendContactMessage:', error);

    let userMessage = 'Error al enviar mensaje';
    if (error.message.includes('Failed to fetch')) {
      userMessage = 'Error de conexión. Verifica tu internet y el estado del servidor.';
    }

    return {
      success: false,
      message: userMessage,
      error: error.message
    };
  }
};

// Función de prueba para verificar conectividad
export const testConnection = async () => {
  try {
    console.log('🔍 Probando conexión con Google Apps Script...');
    
    const testData = {
      name: 'Test Connection',
      email: 'test@example.com',
      phone: '',
      message: 'Prueba de conectividad'
    };

    const result = await sendContactMessage(testData);
    console.log('🔍 Resultado de prueba:', result);
    return result;
  } catch (error) {
    console.error('🔍 Error en prueba de conexión:', error);
    return { success: false, error: error.message };
  }
};

// Resto de funciones originales para compatibilidad...
const GOOGLE_SHEET_URL = process.env.REACT_APP_GOOGLE_SHEET_ENDPOINT;

const extractSheetId = (url) => {
  const matches = url?.match(/\/d\/([a-zA-Z0-9-_]+)/);
  return matches ? matches[1] : null;
};

const SHEET_ID = extractSheetId(GOOGLE_SHEET_URL);

export const fetchSheetData = async (sheetName = '') => {
  try {
    if (!SHEET_ID) {
      console.warn('⚠️ ID de hoja de cálculo no válido (revisa tu .env)');
      return getExampleProducts();
    }

    let publicCsvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv`;
    if (sheetName) {
      publicCsvUrl += `&sheet=${encodeURIComponent(sheetName)}`;
    }

    console.log('📥 Cargando datos desde:', publicCsvUrl);

    const response = await fetch(publicCsvUrl);
    if (!response.ok) {
      throw new Error(`Error al obtener datos: ${response.status} ${response.statusText}`);
    }

    const csvText = await response.text();
    if (!csvText.trim()) {
      throw new Error('La hoja de cálculo está vacía');
    }

    const products = parseCSVToProducts(csvText);
    console.log(`✅ Se cargaron ${products.length} productos desde Google Sheets`);
    return products;

  } catch (error) {
    console.error('❌ Error al obtener datos de Google Sheets:', error);
    console.log('⚠️ Usando datos de ejemplo como respaldo');
    return getExampleProducts();
  }
};

const parseCSVToProducts = (csvText) => {
  const rows = csvText.split('\n').filter(r => r.trim() !== '');
  if (rows.length < 2) {
    throw new Error('El CSV debe tener encabezados y al menos una fila de datos');
  }

  const headers = parseCSVRow(rows[0].replace(/^\uFEFF/, ''));
  const products = [];

  for (let i = 1; i < rows.length; i++) {
    const values = parseCSVRow(rows[i]);
    if (values.length === 0 || values.every(val => val === '')) continue;

    const product = {};
    headers.forEach((header, index) => {
      const cleanHeader = header.toLowerCase().trim();
      const value = values[index] ? values[index].trim() : '';

      if (cleanHeader === 'id') {
        product.id = value;
      } else if (cleanHeader.includes('nombre') || cleanHeader.includes('producto')) {
        product.name = value;
      } else if (cleanHeader.includes('precio')) {
        product.price = normalizePrice(value);
      } else if (cleanHeader.includes('stock') || cleanHeader.includes('cantidad') || cleanHeader.includes('disponible')) {
        product.stock = parseInt(value) || 0;
      } else if (cleanHeader.includes('descripcion') || cleanHeader.includes('descripción')) {
        product.description = value;
      } else if (cleanHeader.includes('categoria') || cleanHeader.includes('categoría')) {
        product.category = value;
      } else if (cleanHeader.includes('imagen') || cleanHeader.includes('foto')) {
        product.image = value;
      } else {
        product[cleanHeader] = value;
      }
    });

    if (product.name) {
      if (!product.id) {
        product.id = generateStableId(product.name, product.category || '', i);
      }
      products.push(product);
    }
  }

  return products;
};

const parseCSVRow = (row) => {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    const nextChar = row[i + 1];

    if (char === '"' && nextChar === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  values.push(current);
  return values;
};

const normalizePrice = (value) => {
  if (!value) return 0;
  let clean = value.replace(/[^\d.,]/g, '');

  if (clean.includes(',') && clean.includes('.')) {
    if (clean.lastIndexOf(',') > clean.lastIndexOf('.')) {
      clean = clean.replace(/\./g, '').replace(',', '.');
    } else {
      clean = clean.replace(/,/g, '');
    }
  } else if (clean.includes(',')) {
    clean = clean.replace(',', '.');
  }

  return parseFloat(clean) || 0;
};

const generateStableId = (name, category, index) => {
  return `${name}-${category}-${index}`.toLowerCase().replace(/\s+/g, '-');
};

const getExampleProducts = () => ([
  { id: 1, name: 'Lechuga Orgánica', price: 2500, stock: 20, description: 'Lechuga fresca sin pesticidas', category: 'Verduras' },
  { id: 2, name: 'Tomates Orgánicos', price: 3000, stock: 15, description: 'Tomates rojos maduros y jugosos', category: 'Verduras' },
  { id: 3, name: 'Zanahorias Orgánicas', price: 2000, stock: 30, description: 'Zanahorias dulces y crujientes', category: 'Verduras' },
  { id: 4, name: 'Manzanas Orgánicas', price: 4000, stock: 25, description: 'Manzanas rojas sin químicos', category: 'Frutas' },
  { id: 5, name: 'Bananos Orgánicos', price: 1500, stock: 40, description: 'Bananos maduros y dulces', category: 'Frutas' }
]);

export const sendDataToSheet = async (data) => {
  console.log('📤 Enviando datos a Google Sheets (simulado):', data);
  await new Promise(resolve => setTimeout(resolve, 1000));
  return { success: true, message: 'Datos enviados correctamente (simulado)', data };
};