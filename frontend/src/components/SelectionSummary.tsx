import type { SelectedSeat } from '../types'
import { formatPrice, getPriceForTier } from '../utils/pricing'

interface SelectionSummaryProps {
  selectedSeats: SelectedSeat[]
  maxSeats: number
  onClear: () => void
}

export const SelectionSummary = ({ selectedSeats, maxSeats, onClear }: SelectionSummaryProps) => {
  const subtotal = selectedSeats.reduce((sum, seat) => sum + getPriceForTier(seat.priceTier), 0)

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-gray-800">Your Selection</h3>
        <span className="text-sm font-semibold text-gray-600">
          {selectedSeats.length} / {maxSeats} seats
        </span>
      </div>

      {selectedSeats.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No seats selected</p>
      ) : (
        <>
          <div className="max-h-[300px] overflow-y-auto mb-4">
            {selectedSeats.map(seat => (
              <div key={seat.id} className="py-3 border-b border-gray-100 last:border-b-0">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-800">
                    {seat.sectionLabel} - Row {seat.rowIndex}, Seat {seat.col}
                  </span>
                  <span className="text-sm font-semibold text-blue-600">
                    {formatPrice(getPriceForTier(seat.priceTier))}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t-2 border-gray-200 pt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold text-gray-800">Subtotal:</span>
              <span className="text-2xl font-bold text-green-600">{formatPrice(subtotal)}</span>
            </div>

            <button
              onClick={onClear}
              className="w-full py-3 bg-red-500 text-white font-semibold rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
              aria-label="Clear all selected seats"
            >
              Clear Selection
            </button>
          </div>
        </>
      )}
    </div>
  )
}
