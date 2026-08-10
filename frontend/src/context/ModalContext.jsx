import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ModalContext = createContext(null);

export function ModalProvider({ children }) {
  const [stare, setStare] = useState(null);
  const rezolvaRef = useRef(null);

  const confirma = useCallback((mesaj) => {
    return new Promise((resolve) => {
      rezolvaRef.current = resolve;
      setStare({ mesaj, tip: 'confirm' });
    });
  }, []);

  const anunta = useCallback((mesaj) => {
    return new Promise((resolve) => {
      rezolvaRef.current = resolve;
      setStare({ mesaj, tip: 'alert' });
    });
  }, []);

  function inchide(rezultat) {
    setStare(null);
    if (rezolvaRef.current) {
      rezolvaRef.current(rezultat);
      rezolvaRef.current = null;
    }
  }

  return (
    <ModalContext.Provider value={{ confirma, anunta }}>
      {children}

      {stare && (
        <div className="modal-fundal">
          <div className="modal-caseta">
            <p>{stare.mesaj}</p>
            <div className="modal-actiuni">
              {stare.tip === 'confirm' ? (
                <>
                  <button className="buton-secundar" onClick={() => inchide(false)}>
                    Anulează
                  </button>
                  <button className="buton-principal" onClick={() => inchide(true)}>
                    Confirmă
                  </button>
                </>
              ) : (
                <button className="buton-principal" onClick={() => inchide(true)}>
                  Am înțeles
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
}

export function useModal() {
  return useContext(ModalContext);
}
