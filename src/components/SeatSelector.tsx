import { useState } from "react";
import {
  Bike,
  X,
  RotateCcw,
  ToggleLeft,
  ToggleRight,
  UserCheck,
} from "lucide-react";

type SeatStatus = "available" | "occupied" | "selected" | "disabled";

interface Seat {
  id: string;
  row: string;
  number: number;
  status: SeatStatus;
  memberNumber?: string;
}

function SeatSelector() {
  const rows = ["A", "B", "C", "D", "E"];
  const seatsPerRow = 5;

  // Inicializar espacios de bicicletas
  const [seats, setSeats] = useState<Seat[]>(() => {
    const initialSeats: Seat[] = [];
    rows.forEach((row, rowIndex) => {
      for (let i = 1; i <= seatsPerRow; i++) {
        // Algunos lugares ocupados aleatoriamente con números de socio
        const isOccupied = Math.random() > 0.7;

        initialSeats.push({
          id: `${row}${i}`,
          row,
          number: i,
          status: isOccupied ? "occupied" : "available",
          memberNumber: isOccupied
            ? `${Math.floor(Math.random() * 9000) + 1000}`
            : undefined,
        });
      }
    });
    return initialSeats;
  });

  const [isManagementMode, setIsManagementMode] = useState(false);
  const [showMemberInput, setShowMemberInput] = useState(false);
  const [selectedSeatForInput, setSelectedSeatForInput] = useState<
    string | null
  >(null);
  const [memberNumberInput, setMemberNumberInput] = useState("");

  const handleSeatClick = (seatId: string) => {
    const seat = seats.find((s) => s.id === seatId);
    if (!seat) return;

    if (isManagementMode) {
      // Modo gestión: alternar entre disponible y deshabilitado
      setSeats((prevSeats) =>
        prevSeats.map((s) => {
          if (
            s.id === seatId &&
            (s.status === "available" || s.status === "disabled")
          ) {
            return {
              ...s,
              status: s.status === "disabled" ? "available" : "disabled",
            };
          }
          return s;
        }),
      );
    } else {
      // Modo normal
      if (seat.status === "available") {
        // Abrir input para ingresar número de socio
        setSelectedSeatForInput(seatId);
        setShowMemberInput(true);
        setMemberNumberInput("");
      } else if (seat.status === "selected") {
        // Deseleccionar y remover número de socio
        setSeats((prevSeats) =>
          prevSeats.map((s) =>
            s.id === seatId
              ? { ...s, status: "available", memberNumber: undefined }
              : s,
          ),
        );
      }
    }
  };

  const handleMemberNumberSubmit = () => {
    if (memberNumberInput.trim() && selectedSeatForInput) {
      setSeats((prevSeats) =>
        prevSeats.map((seat) =>
          seat.id === selectedSeatForInput
            ? {
                ...seat,
                status: "selected",
                memberNumber: memberNumberInput.trim(),
              }
            : seat,
        ),
      );
      setShowMemberInput(false);
      setSelectedSeatForInput(null);
      setMemberNumberInput("");
    }
  };

  const handleCancelInput = () => {
    setShowMemberInput(false);
    setSelectedSeatForInput(null);
    setMemberNumberInput("");
  };

  const handleResetOccupied = () => {
    setSeats((prevSeats) =>
      prevSeats.map((seat) => ({
        ...seat,
        status: seat.status === "occupied" ? "available" : seat.status,
        memberNumber:
          seat.status === "occupied" ? undefined : seat.memberNumber,
      })),
    );
  };

  const handleConfirmReservation = () => {
    setSeats((prevSeats) =>
      prevSeats.map((seat) => ({
        ...seat,
        status: seat.status === "selected" ? "occupied" : seat.status,
        // Mantener el número de socio cuando se confirma la reserva
      })),
    );
  };

  const selectedSeats = seats.filter((seat) => seat.status === "selected");

  function getSeatIconColor(seat: Seat) {
    switch(seat.status){
      /*case "disabled":
        return "bg-gray-800 cursor-pointer border-2 border-gray-700";
      case "occupied":
        return "bg-gray-600 cursor-not-allowed";
      case "selected":
         return "bg-blue-500 hover:bg-blue-600 cursor-pointer";*/
      default:
        return "bg-green-400 hover:bg-green-500 cursor-pointer";
    }    
  };

  const getSeatTooltip = (seat: Seat) => {
    if (seat.memberNumber) {
      return `${seat.id} - Socio: ${seat.memberNumber}`;
    }
    return seat.id;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          Estacionamiento de Bicicletas
        </h1>
        <p className="text-gray-300">
          Selecciona de los espacios disponibles e ingresa tu número de socio
        </p>
      </div>

      {/* Botones de control */}
      <div className="flex flex-wrap justify-center gap-4 mb-8">
        <button
          onClick={handleResetOccupied}
          className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-bold transition-colors flex items-center gap-2"
        >
          <RotateCcw className="w-5 h-5" />
          Reset Ocupados
        </button>
        <button
          onClick={() => setIsManagementMode(!isManagementMode)}
          className={`${
            isManagementMode
              ? "bg-purple-600 hover:bg-purple-700"
              : "bg-gray-600 hover:bg-gray-700"
          } text-white px-6 py-3 rounded-lg font-bold transition-colors flex items-center gap-2`}
        >
          {isManagementMode ? (
            <ToggleRight className="w-5 h-5" />
          ) : (
            <ToggleLeft className="w-5 h-5" />
          )}
          {isManagementMode ? "Modo Gestión: ON" : "Modo Gestión: OFF"}
        </button>
      </div>

      {isManagementMode && (
        <div className="bg-purple-900 border border-purple-600 text-white text-center py-3 rounded-lg mb-6 max-w-2xl mx-auto">
          <p className="font-semibold">
            🔧 Modo Gestión Activo - Click en los espacios para
            habilitar/deshabilitar
          </p>
        </div>
      )}

      {/* Modal para ingresar número de socio */}
      {showMemberInput && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-8 max-w-md w-full mx-4 border-2 border-blue-500">
            <div className="flex items-center gap-3 mb-6">
              <UserCheck className="w-8 h-8 text-blue-500" />
              <h2 className="text-2xl font-bold text-white">
                Espacio {selectedSeatForInput}
              </h2>
            </div>
            <p className="text-gray-300 mb-4">
              Ingresa tu número de socio para apartar esta bicicleta:
            </p>
            <input
              type="text"
              value={memberNumberInput}
              onChange={(e) => setMemberNumberInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleMemberNumberSubmit()}
              placeholder="Ej: 1234"
              className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg border-2 border-gray-600 focus:border-blue-500 focus:outline-none text-lg mb-6"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={handleCancelInput}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-bold transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleMemberNumberSubmit}
                disabled={!memberNumberInput.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-bold transition-colors"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tablero de espacios */}
      <div className="max-w-5xl mx-auto mb-8">
        {rows.map((row) => (
          <div
            key={row}
            className="flex items-center justify-center gap-2 mb-3"
          >
            {/* Letra de fila */}
            <div className="w-8 text-center text-white font-bold">{row}</div>

            {/* Espacios */}
            <div className="flex gap-2">
              {seats
                .filter((seat) => seat.row === row)
                .map((seat) => (
                  <button
                    key={seat.id}
                    onClick={() => handleSeatClick(seat.id)}
                    disabled={!isManagementMode && seat.status === "occupied"}
                    /*className={`w-10 h-10 rounded-lg transition-all duration-200 transform hover:scale-110 flex items-center justify-center ${getSeatIconColor(seat)}`}*/
                    className={getSeatIconColor(seat)}
                    title={getSeatTooltip(seat)}
                  >
                    <Bike className={`w-5 h-5 text-white`} />
                  </button>
                ))}
            </div>

            {/* Letra de fila (derecha) */}
            <div className="w-8 text-center text-white font-bold">{row}</div>
          </div>
        ))}
      </div>

      {/* Leyenda */}
      <div className="flex flex-wrap justify-center gap-6 mb-8">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-400 rounded-lg flex items-center justify-center">
            <Bike className="w-4 h-4 text-white" />
          </div>
          <span className="text-white">Disponible</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Bike className="w-4 h-4 text-white" />
          </div>
          <span className="text-white">Apartado (Tu selección)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-600 rounded-lg flex items-center justify-center">
            <Bike className="w-4 h-4 text-white" />
          </div>
          <span className="text-white">Ocupado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-800 border-2 border-gray-700 rounded-lg flex items-center justify-center">
            <Bike className="w-4 h-4 text-white" />
          </div>
          <span className="text-white">Deshabilitado</span>
        </div>
      </div>

      {/* Panel de resumen */}
      {selectedSeats.length > 0 && !isManagementMode && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t-4 border-blue-600 shadow-2xl">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-white font-bold text-xl mb-2">
                  Bicicletas Apartadas para la Clase
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedSeats.map((seat) => (
                    <span
                      key={seat.id}
                      className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2"
                      title={`Socio: ${seat.memberNumber}`}
                    >
                      <UserCheck className="w-4 h-4" />
                      {seat.id} - Socio: {seat.memberNumber}
                      <button
                        onClick={() => handleSeatClick(seat.id)}
                        className="ml-1 hover:bg-blue-700 rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <p className="text-gray-300 text-sm">Total de espacios</p>
                <p className="text-white text-3xl font-bold">
                  {selectedSeats.length}
                </p>
                <button
                  onClick={handleConfirmReservation}
                  className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold transition-colors"
                >
                  Confirmar Reserva
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SeatSelector;
