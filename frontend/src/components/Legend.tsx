export const Legend = () => {
  const legendItems = [
    { color: '#2196F3', label: 'Available' },
    { color: '#4CAF50', label: 'Selected' },
    { color: '#FF6B35', label: 'Reserved' },
    { color: '#9E9E9E', label: 'Sold' },
    { color: '#FFD700', label: 'Held' },
  ]

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h4 className="text-base font-semibold text-gray-800 mb-3">Legend</h4>
      <div className="flex flex-wrap gap-4">
        {legendItems.map(item => (
          <div key={item.label} className="flex items-center gap-2">
            <div
              className="w-5 h-5 rounded-full border border-white shadow-sm"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-gray-600">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
