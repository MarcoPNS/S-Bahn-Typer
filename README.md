# S-Bahn Typer

A typing game that lets you race through German S-Bahn networks by typing station names. Inspired by Metro Typing (Seoul) and similar typing games.

![S-Bahn Typer](https://img.shields.io/badge/version-0.1.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🚂 About

S-Bahn Typer transforms typing practice into an engaging transit adventure. Players navigate through real S-Bahn networks across Germany, typing station names as quickly and accurately as possible. The game visualizes your journey as a train moving along the network map, with your typing speed determining the train's speed.

### Currently Available Networks

- **Rhein-Ruhr** (9 lines: S1, S2, S3, S4, S5, S7, S8, S9, S68)
- **Berlin** (16 lines, matching the 2026 Linienplan: S1, S2, S3, S5, S7, S8, S9, S15, S25, S26, S41, S42, S46, S47, S75, S85)

## ✨ Features

- **Real S-Bahn Networks**: Navigate authentic transit maps with actual station names and distances
- **Live Visualization**: Watch your train move along the network as you type
- **Speed Metrics**: Real-time km/h display based on your typing speed
- **Accuracy Tracking**: Monitor your typing accuracy throughout the journey
- **Multiple Lines**: Each network features multiple S-Bahn lines with different routes and challenges
- **Progress Tracking**: See how far you've traveled and how many stations remain
- **Results Summary**: Get detailed statistics after completing a line (WPM, accuracy, distance, time)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/s-bahn-typer.git
cd s-bahn-typer

# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## 🗺️ Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── debug/             # Debug mode for network editing
│   ├── play/              # Main game screen
│   ├── select/            # Network and line selection
│   ├── results/           # Post-game statistics
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── NetworkMap.tsx     # Network visualization
│   ├── Speedometer.tsx    # Speed display
│   ├── StationInput.tsx   # Typing input component
│   └── Train.tsx          # Train animation
├── data/                  # Network data
│   ├── types.ts           # TypeScript type definitions
│   ├── index.ts           # Data access functions
│   ├── berlin.ts          # Berlin network data
│   └── rhein-ruhr.ts      # Rhein-Ruhr network data
└── lib/                   # Utility functions
    └── game-engine.ts     # Game logic and calculations
```

## 🛠️ Technology Stack

- **Framework**: Next.js 16
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Deployment**: Vercel (recommended)

## 🤝 Contributing

We welcome contributions! S-Bahn Typer is designed to be easily extensible with new networks, lines, and stations.

### Adding a New S-Bahn Network

1. **Create the network data file** in `src/data/` (e.g., `munich.ts`)

2. **Define the network structure**:

```typescript
import { Network } from './types';

export const munich: Network = {
  id: 'munich',
  name: 'München',
  stations: [
    { id: 'marienplatz', name: 'Marienplatz', x: 500, y: 300, type: 'major' },
    { id: 'hauptbahnhof', name: 'Hauptbahnhof', x: 450, y: 320, type: 'major' },
    // ... more stations
  ],
  lines: [
    {
      id: 's1',
      name: 'S1',
      color: '#87CEEB',
      stops: [
        { stationId: 'hauptbahnhof', distanceKm: 0 },
        { stationId: 'marienplatz', distanceKm: 2.5 },
        // ... more stops
      ]
    },
    // ... more lines
  ]
};
```

3. **Register the network** in `src/data/index.ts`:

```typescript
import { munich } from './munich';

export const networks: Network[] = [rheinRuhr, berlin, munich];
```

### Adding Lines to Existing Networks

1. **Add stations** to the network's `stations` array in the network file
2. **Define the line** in the `lines` array with:
   - Unique `id`
   - Display `name`
   - Line `color` (hex format)
   - `stops` array with `stationId` references and `distanceKm` from previous stop

### Station Coordinates

Station coordinates (`x`, `y`) are used for map rendering. The coordinate system is arbitrary - just ensure stations are positioned in a way that makes geographic sense relative to each other. You can use the debug mode (`/debug`) to visually adjust coordinates.

### Station Types

- `major`: Larger display, typically main stations or transfer points
- `regular`: Standard stations

### Line Colors

Use authentic S-Bahn line colors when possible. Common German S-Bahn colors:
- S1: Light blue (#87CEEB) or green (#00A86B)
- S2: Red (#DC143C) or brown (#8B4513)
- S3: Blue (#1E90FF) or dark blue (#00008B)
- S4: Yellow (#FFD700) or orange (#FFA500)
- S5: Orange (#FF8C00) or green (#228B22)
- S6: Green (#32CD32) or pink (#FF69B4)
- S7: Purple (#8A2BE2) or magenta (#FF00FF)
- S8: Yellow (#FFD700) or orange (#FFA500)
- S9: Orange (#FF8C00) or red (#DC143C)

### Debug Mode

The debug page (`/debug`) provides tools for network development:
- View the entire network with all lines
- Drag stations to adjust their coordinates
- Copy the updated station array to clipboard

### Data Guidelines

1. **Station names**: Use official German names as displayed on station signs
2. **Distances**: Use actual distances between consecutive stations in kilometers
3. **Stop order**: Stops must follow the actual route direction
4. **Shared stations**: If multiple lines share a station, use the same `stationId` in all lines

### Pull Request Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/add-munich-network`)
3. Add your network data following the structure above
4. Test the network in development mode
5. Commit your changes (see [Commit Messages](#commit-messages))
6. Push to your branch (`git push origin feature/add-munich-network`)
7. Open a Pull Request

### Commit Messages

Releases are automated with [release-please](https://github.com/googleapis/release-please) based on [Conventional Commits](https://www.conventionalcommits.org/):

- `fix: ...` → patch release (`0.1.x`)
- `feat: ...` → minor release (`0.x.0`)
- `feat!: ...` or a `BREAKING CHANGE:` footer → major release (`x.0.0`)

Every push to `main` updates a release PR that bumps `package.json` and `CHANGELOG.md`. Merging it creates the version tag and GitHub release. Commits that don't follow the convention are ignored when calculating the next version.

### What to Contribute

- **New networks**: Other German cities (München, Hamburg, Frankfurt, Stuttgart, etc.)
- **Missing lines**: Complete networks that have only partial line coverage
- **New features**: Multiplayer mode, time trials, achievements
- **Bug fixes**: Any issues you discover
- **Translations**: Support for additional languages
- **Documentation**: Improve or expand documentation

## 📊 Game Mechanics

- **Typing**: Type each station name as it appears
- **Progression**: Complete stations to advance along the line
- **Speed**: Your typing speed (characters per minute) is converted to km/h
- **Accuracy**: Incorrect keystrokes reduce your accuracy percentage
- **Completion**: Reach the final station to complete the line

## 🎮 How to Play

1. Select an S-Bahn network from the landing page
2. Choose a specific line to ride
3. Type each station name as quickly and accurately as possible
4. Watch your train move along the network map
5. Complete the line to see your final statistics

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by [Metro Typing](https://metrotyping.com) (Seoul Metro typing game)
- Network data based on official Deutsche Bahn S-Bahn information
- Built with [Next.js](https://nextjs.org/) and [Tailwind CSS](https://tailwindcss.com/)

## 🐛 Known Issues

- Network maps are simplified representations, not geographically accurate
- Station distances are approximate
- Speed calculations are for entertainment purposes

## 📧 Contact

For questions or suggestions, please open an issue on GitHub.

---

**Happy typing and enjoy the ride! 🚆**
