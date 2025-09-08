import { useState, useEffect } from "react";
import { fetchSheetData } from "../utils/googleSheetsService";

export const useGoogleSheets = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await fetchSheetData(); // llama a tu servicio que trae datos de Google Sheets
      setProducts(data);
      setError(null);
    } catch (err) {
      console.error("Error cargando productos:", err);
      setError("Error al cargar los productos desde Google Sheets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return { products, loading, error, loadProducts };
};
