import { useEffect, useState } from "react";
import api from "../services/api";
import PharmacyLayout from "../components/PharmacyLayout";

function PharmacyInventory() {
  const [medicines, setMedicines] = useState([]);
  const [message, setMessage] = useState("");

  const loadMedicines = async () => {
    try {
      const response = await api.get("/Pharmacy/medicines");
      setMedicines(response.data);
    } catch {
      setMessage("Unable to load medicines.");
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  return (
    <PharmacyLayout
      title="Medicine Inventory"
      subtitle="View available medicines and current stock details."
    >
      {message && <p className="message">{message}</p>}

      <div className="table-card">
        <h2>Medicine Stock List</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Category</th>
                <th>Unit Price</th>
                <th>Stock Quantity</th>
                <th>Reorder Level</th>
                <th>Expiry Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {medicines.length === 0 ? (
                <tr>
                  <td colSpan="7">No medicines found.</td>
                </tr>
              ) : (
                medicines.map((medicine) => (
                  <tr key={medicine.medicineId}>
                    <td>{medicine.medicineName}</td>
                    <td>{medicine.category || "-"}</td>
                    <td>Rs. {medicine.unitPrice}</td>

                    <td>
                      {medicine.stockQuantity <= medicine.reorderLevel ? (
                        <span className="status-badge Cancelled">
                          {medicine.stockQuantity}
                        </span>
                      ) : (
                        <span className="status-badge CheckedIn">
                          {medicine.stockQuantity}
                        </span>
                      )}
                    </td>

                    <td>{medicine.reorderLevel}</td>

                    <td>
                      {medicine.expiryDate
                        ? medicine.expiryDate.substring(0, 10)
                        : "-"}
                    </td>

                    <td>
                      {medicine.stockQuantity <= medicine.reorderLevel ? (
                        <span className="status-badge Pending">Low Stock</span>
                      ) : (
                        <span className="status-badge Approved">Available</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PharmacyLayout>
  );
}

export default PharmacyInventory;