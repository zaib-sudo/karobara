// SweetAlert2 ka central wrapper — har page yahan se alert/confirm call karta hai.
// Component ke andar import karna behtar hai; baqi calls dynamic import se hoti hain.
let SwalPromise;
function loadSwal() {
  if (!SwalPromise) {
    SwalPromise = import("sweetalert2").then((m) => m.default);
  }
  return SwalPromise;
}

const baseOptions = {
  confirmButtonColor: "#2563eb",
  cancelButtonColor: "#64748b",
};

export async function showSuccess(title, text) {
  const Swal = await loadSwal();
  return Swal.fire({ ...baseOptions, icon: "success", title, text });
}

export async function showError(title, text) {
  const Swal = await loadSwal();
  return Swal.fire({ ...baseOptions, icon: "error", title, text });
}

export async function showInfo(title, text) {
  const Swal = await loadSwal();
  return Swal.fire({ ...baseOptions, icon: "info", title, text });
}

export async function confirmDelete(text) {
  const Swal = await loadSwal();
  const result = await Swal.fire({
    ...baseOptions,
    icon: "warning",
    title: "Pakka delete karna hai?",
    text: text || "Ye record hamesha ke liye hat jayega.",
    showCancelButton: true,
    confirmButtonText: "Haan, delete karo",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#dc2626",
    reverseButtons: true,
  });
  return result.isConfirmed;
}
