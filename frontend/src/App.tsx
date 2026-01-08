import { useState } from 'react'

import { Legend } from './components/Legend'
import { SeatDetails } from './components/SeatDetails'
import { SeatMap } from './components/SeatMap'
import { SelectionSummary } from './components/SelectionSummary'
import { useSelectedSeats } from './hooks/useSelectedSeats'
import { useVenueData } from './hooks/useVenueData'
import type { SelectedSeat } from './types'

function App() {
  const { venueData, loading, error } = useVenueData()
  const { selectedSeats, toggleSeat, clearSelection, isSelected, canSelectMore, maxSeats } =
    useSelectedSeats()
  const [focusedSeat, setFocusedSeat] = useState<SelectedSeat | null>(null)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading venue data...</div>
      </div>
    )
  }

  if (error || !venueData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-red-600">Error: {error || 'Failed to load venue data'}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">{venueData.name}</h1>
        <p className="text-gray-600">Select up to {maxSeats} seats for your event</p>
      </header>

      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
        <div className="flex flex-col gap-4">
          <SeatMap
            venueData={venueData}
            selectedSeats={selectedSeats}
            onSeatClick={toggleSeat}
            onSeatFocus={setFocusedSeat}
            isSelected={isSelected}
            canSelectMore={canSelectMore}
          />
          <Legend />
        </div>

        <aside className="flex flex-col gap-6 lg:order-none order-first">
          <SeatDetails seat={focusedSeat} />
          <SelectionSummary
            selectedSeats={selectedSeats}
            maxSeats={maxSeats}
            onClear={clearSelection}
          />
        </aside>
      </div>
    </div>
  )
}

export default App
