const NEXT = {
  Applied: ["Assessment", "Interview", "Rejected"],
  Assessment: ["Interview", "Rejected"],
  Interview: ["Offer", "Rejected"],
  Offer: [],
  Rejected: [],
};

const day = (d) => d.slice(0, 10);

export default function ApplicationList({ items, onStatus, onEdit, onDelete }) {
  if (!items.length) return <p className="empty">No applications found.</p>;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <ul>
      {items.map((a) => {
        const overdue =
          a.nextActionDate &&
          day(a.nextActionDate) < today &&
          !["Offer", "Rejected"].includes(a.status);
        return (
          <li key={a._id} className={overdue ? "item overdue" : "item"}>
            <div className="info">
              <strong>{a.company}</strong>
              <span>{a.role}</span>
              <small>
                Applied {day(a.appliedDate)}
                {a.nextActionDate && ` · Next action ${day(a.nextActionDate)}`}
                {overdue && " · Overdue"}
              </small>
              {a.notes && <small>{a.notes}</small>}
            </div>
            <div className="actions">
              <select
                value={a.status}
                onChange={(e) => onStatus(a._id, e.target.value)}
              >
                {[a.status, ...NEXT[a.status]].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <button onClick={() => onEdit(a)}>Edit</button>
              <button onClick={() => onDelete(a._id)}>Delete</button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
