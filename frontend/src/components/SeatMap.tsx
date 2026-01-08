import { useCallback, useRef, useState } from 'react'

import type { Seat, SelectedSeat, VenueData } from '../types'

interface SeatMapProps {
  venueData: VenueData
  selectedSeats: SelectedSeat[]
  onSeatClick: (seat: SelectedSeat) => void
  onSeatFocus: (seat: SelectedSeat | null) => void
  isSelected: (seatId: string) => boolean
  canSelectMore: boolean
}

export const SeatMap = ({
  venueData,
  onSeatClick,
  onSeatFocus,
  isSelected,
  canSelectMore,
}: SeatMapProps) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const [focusedSeatId, setFocusedSeatId] = useState<string | null>(null)

  const getSeatColor = useCallback(
    (seat: Seat) => {
      if (isSelected(seat.id)) return '#4CAF50'
      switch (seat.status) {
        case 'available':
          return '#2196F3'
        case 'reserved':
          return '#FF6B35'
        case 'sold':
          return '#9E9E9E'
        case 'held':
          return '#FFD700'
        default:
          return '#2196F3'
      }
    },
    [isSelected]
  )

  const handleSeatClick = useCallback(
    (seat: Seat, sectionId: string, sectionLabel: string, rowIndex: number) => {
      if (seat.status !== 'available' && !isSelected(seat.id)) return
      if (!canSelectMore && !isSelected(seat.id)) return

      const selectedSeat: SelectedSeat = {
        ...seat,
        sectionId,
        sectionLabel,
        rowIndex,
      }
      onSeatClick(selectedSeat)
    },
    [onSeatClick, isSelected, canSelectMore]
  )

  const handleSeatFocus = useCallback(
    (seat: Seat, sectionId: string, sectionLabel: string, rowIndex: number) => {
      setFocusedSeatId(seat.id)
      const selectedSeat: SelectedSeat = {
        ...seat,
        sectionId,
        sectionLabel,
        rowIndex,
      }
      onSeatFocus(selectedSeat)
    },
    [onSeatFocus]
  )

  const handleSeatBlur = useCallback(() => {
    setFocusedSeatId(null)
    onSeatFocus(null)
  }, [onSeatFocus])

  const handleKeyDown = useCallback(
    (
      e: React.KeyboardEvent,
      seat: Seat,
      sectionId: string,
      sectionLabel: string,
      rowIndex: number
    ) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleSeatClick(seat, sectionId, sectionLabel, rowIndex)
      }
    },
    [handleSeatClick]
  )

  return (
    <div className="w-full h-full overflow-auto bg-gray-100 rounded-lg shadow-md">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${venueData.map.width} ${venueData.map.height}`}
        className="w-full h-auto block"
        role="application"
        aria-label={`${venueData.name} seating map`}
      >
        {venueData.sections.map(section => (
          <g
            key={section.id}
            transform={`translate(${section.transform.x}, ${section.transform.y})`}
          >
            {section.rows.map(row =>
              row.seats.map(seat => {
                const selected = isSelected(seat.id)
                const focused = focusedSeatId === seat.id
                const isAvailable = seat.status === 'available' || selected
                const isDisabled = !isAvailable && !selected
                const cannotSelect = !canSelectMore && !selected

                return (
                  <circle
                    key={seat.id}
                    cx={seat.x}
                    cy={seat.y}
                    r={12}
                    fill={getSeatColor(seat)}
                    stroke={focused ? '#000' : selected ? '#2E7D32' : '#fff'}
                    strokeWidth={focused ? 1.5 : selected ? 1.5 : 1}
                    opacity={1}
                    className={`transition-transform duration-200 ease-in-out outline-none ${
                      isDisabled || cannotSelect
                        ? 'cursor-not-allowed'
                        : 'cursor-pointer hover:scale-125'
                    }`}
                    style={{
                      transformOrigin: `${seat.x}px ${seat.y}px`,
                    }}
                    role="button"
                    tabIndex={isDisabled ? -1 : 0}
                    aria-label={`Section ${section.label}, Row ${row.index}, Seat ${seat.col}, ${seat.status}, Price tier ${seat.priceTier}${selected ? ', selected' : ''}`}
                    aria-pressed={selected}
                    aria-disabled={isDisabled || cannotSelect}
                    onClick={() => handleSeatClick(seat, section.id, section.label, row.index)}
                    onFocus={() => handleSeatFocus(seat, section.id, section.label, row.index)}
                    onBlur={handleSeatBlur}
                    onKeyDown={e => handleKeyDown(e, seat, section.id, section.label, row.index)}
                  />
                )
              })
            )}
          </g>
        ))}
      </svg>
    </div>
  )
}
