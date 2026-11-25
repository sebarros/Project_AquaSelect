function StatusBadge({ estado }) {
  const clases = {
    Pendiente: "status-pendiente",
    "En proceso": "status-proceso",
    Finalizada: "status-finalizada"
  };

  return <span className={`status-badge ${clases[estado] || ""}`}>{estado}</span>;
}

export default StatusBadge;
