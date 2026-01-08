import { useEffect, useState } from 'react'

import type { SelectedSeat } from '../types'

const STORAGE_KEY = 'selected-seats'
const MAX_SEATS = 8

export const useSelectedSeats = () => {
  const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSeats))
  }, [selectedSeats])

  const toggleSeat = (seat: SelectedSeat) => {
    setSelectedSeats(prev => {
      const isSelected = prev.some(s => s.id === seat.id)
      if (isSelected) {
        return prev.filter(s => s.id !== seat.id)
      }
      if (prev.length >= MAX_SEATS) {
        return prev
      }
      return [...prev, seat]
    })
  }

  const clearSelection = () => {
    setSelectedSeats([])
  }

  const isSelected = (seatId: string) => {
    return selectedSeats.some(s => s.id === seatId)
  }

  const canSelectMore = selectedSeats.length < MAX_SEATS

  return {
    selectedSeats,
    toggleSeat,
    clearSelection,
    isSelected,
    canSelectMore,
    maxSeats: MAX_SEATS,
  }
}
