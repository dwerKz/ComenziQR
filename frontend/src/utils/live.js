const ascultatori = new Set();
let sursa;

// Reîncarcă la orice schimbare de pe server; la 30 s ca rezervă
export default function live(incarca) {
  if (!sursa) {
    sursa = new EventSource('/api/evenimente');
    sursa.onmessage = () => ascultatori.forEach((f) => f());
  }
  ascultatori.add(incarca);
  const rezerva = setInterval(incarca, 30000);
  return () => {
    ascultatori.delete(incarca);
    clearInterval(rezerva);
  };
}
