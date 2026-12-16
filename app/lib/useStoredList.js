// Data pehle localStorage mein save hota tha (purana useStoredList hook).
// Ab saara data MongoDB APIs (/api/...) se aata hai — ye file sirf
// woh helpers rakhti hai jo pages ab bhi istemal karte hain.
export function formatRs(value) {
  const num = Number(value) || 0;
  return `Rs. ${num.toLocaleString("en-PK")}`;
}

export function todayDate() {
  return new Date().toISOString().slice(0, 10);
}
