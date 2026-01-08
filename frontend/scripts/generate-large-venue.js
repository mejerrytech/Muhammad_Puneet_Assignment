const fs = require('fs');
const path = require('path');

const numSeats = parseInt(process.argv[2]) || 15000;
const seatsPerRow = 50;
const rowHeight = 30;
const seatWidth = 30;
const sectionsCount = 10;

const statuses = ['available', 'available', 'available', 'reserved', 'sold', 'held'];
const priceTiers = [1, 2, 3];

function generateVenue(totalSeats) {
  const seatsPerSection = Math.floor(totalSeats / sectionsCount);
  const rowsPerSection = Math.ceil(seatsPerSection / seatsPerRow);
  
  const sections = [];
  
  for (let s = 0; s < sectionsCount; s++) {
    const sectionId = String.fromCharCode(65 + s); 
    const rows = [];
    
    for (let r = 0; r < rowsPerSection; r++) {
      const seats = [];
      const actualSeatsInRow = Math.min(seatsPerRow, seatsPerSection - (r * seatsPerRow));
      
      for (let c = 0; c < actualSeatsInRow; c++) {
        const seatNum = String(c + 1).padStart(2, '0');
        seats.push({
          id: `${sectionId}-${r + 1}-${seatNum}`,
          col: c + 1,
          x: (s * 600) + (c * seatWidth) + 50,
          y: (r * rowHeight) + 50,
          priceTier: priceTiers[Math.floor(Math.random() * priceTiers.length)],
          status: statuses[Math.floor(Math.random() * statuses.length)]
        });
      }
      
      if (seats.length > 0) {
        rows.push({
          index: r + 1,
          seats
        });
      }
    }
    
    sections.push({
      id: sectionId,
      label: `Section ${sectionId}`,
      transform: {
        x: 0,
        y: 0,
        scale: 1
      },
      rows
    });
  }
  
  return {
    venueId: 'arena-large',
    name: 'Large Test Arena',
    map: {
      width: 6000,
      height: Math.max(2000, rowsPerSection * rowHeight + 100)
    },
    sections
  };
}

const venue = generateVenue(numSeats);
const outputPath = path.join(__dirname, '..', 'public', 'venue-large.json');

fs.writeFileSync(outputPath, JSON.stringify(venue, null, 2));

console.log(`Generated venue with ${numSeats} seats`);
console.log(`Sections: ${venue.sections.length}`);
console.log(`Output: ${outputPath}`);
console.log(`\nTo use this venue, update the fetch URL in useVenueData.ts to '/venue-large.json'`);
