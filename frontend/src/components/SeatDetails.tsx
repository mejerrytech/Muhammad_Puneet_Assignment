import type { SelectedSeat } from '../types'
import { formatPrice, getPriceForTier } from '../utils/pricing'

interface SeatDetailsProps {
  seat: SelectedSeat | null
}

const statusColors = {
  available: 'text-blue-500',
  reserved: 'text-orange-500',
  sold: 'text-gray-500',
  held: 'text-yellow-500',
}

export const SeatDetails = ({ seat }: SeatDetailsProps) => {
  if (!seat) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md text-center text-gray-500">
        <p>Click or focus on a seat to view details</p>
      </div>
    )
  }

  const price = getPriceForTier(seat.priceTier)

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Seat Details</h3>

      <div className="space-y-3">
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="font-semibold text-gray-600">Section:</span>
          <span className="text-gray-800">{seat.sectionLabel}</span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="font-semibold text-gray-600">Row:</span>
          <span className="text-gray-800">{seat.rowIndex}</span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="font-semibold text-gray-600">Seat:</span>
          <span className="text-gray-800">{seat.col}</span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="font-semibold text-gray-600">Price:</span>
          <span className="text-gray-800">{formatPrice(price)}</span>
        </div>

        <div className="flex justify-between items-center py-2">
          <span className="font-semibold text-gray-600">Status:</span>
          <span className={`font-semibold capitalize ${statusColors[seat.status]}`}>
            {seat.status}
          </span>
        </div>
      </div>
    </div>
  )
}
