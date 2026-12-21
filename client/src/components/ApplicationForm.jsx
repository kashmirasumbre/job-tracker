import { useState } from "react";

const EMPTY = {
  company: "",
  role: "",
  appliedDate: "",
  nextActionDate: "",
  notes: "",
};
const toForm = (item) =>
  Object.fromEntries(
    Object.keys(EMPTY).map((k) => [
      k,
      (k.endsWith("Date") ? item[k]?.slice(0, 10) : item[k]) ?? "",
    ]),
  );

export default function ApplicationForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(editing ? toForm(editing) : EMPTY);
  const field = (name, label, type = "text", required = false) => (
    <label>
      {label}
      <input
        type={type}
        required={required}
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      />
    </label>
  );

  async function submit(e) {
    e.preventDefault();
    if ((await onSave(form)) && !editing) setForm(EMPTY);
  }

  return (
    <form onSubmit={submit}>
      {field("company", "Company", "text", true)}
      {field("role", "Role", "text", true)}
      {field("appliedDate", "Applied on", "date", true)}
      {field("nextActionDate", "Next action", "date")}
      {field("notes", "Notes")}
      <button>{editing ? "Update" : "Add"}</button>
      {editing && (
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
