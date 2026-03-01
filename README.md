# City Simulator

> **Built with Claudina App - From Mobile to Live!**
>
> This entire project was created using the Claudina mobile app, demonstrating how you can build and deploy full 3D applications directly from your phone.

A 3D city simulator built with React, Three.js, and TypeScript. Features procedurally generated buildings, animated traffic with collision avoidance, trees, and dynamic lighting.

![City Simulator](https://img.shields.io/badge/3D-City%20Simulator-blue)
![React](https://img.shields.io/badge/React-19-61dafb)
![Three.js](https://img.shields.io/badge/Three.js-0.183-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)
![License](https://img.shields.io/badge/License-MIT-green)

## Demo

**Live Demo:** [https://tiveor.github.io/city-simulator](https://tiveor.github.io/city-simulator)

## Features

- **Procedural City Generation** - Buildings with varying heights, widths, and colors
- **Glowing Windows** - Emissive materials create a nighttime cityscape feel
- **Animated Traffic** - Cars drive through the city with realistic collision avoidance
- **Brake Lights** - Cars' brake lights glow when slowing down
- **Trees** - Two types: pine (cone-shaped) and leafy (spherical clusters)
- **Street Lamps** - Positioned along roads with point lighting
- **Dynamic Sky** - Realistic sky with sun positioning
- **Interactive Controls** - Orbit, zoom, and pan around the city

## Controls

| Action | Control |
|--------|---------|
| Rotate | Left-click + drag |
| Zoom | Scroll wheel |
| Pan | Right-click + drag |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/tiveor/city-simulator.git
cd city-simulator

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Deploy to GitHub Pages

```bash
./deploy.sh
```

## Tech Stack

- **React 19** - UI framework
- **Three.js** - 3D graphics library
- **React Three Fiber** - React renderer for Three.js
- **React Three Drei** - Useful helpers for R3F
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling

## Project Structure

```
src/
  components/
    City.tsx       # Main 3D scene with all components
  App.tsx          # Root component
  main.tsx         # Entry point
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Ideas for Future Features

- [ ] Day/night cycle with animated sun
- [ ] Pedestrians walking on sidewalks
- [ ] Traffic lights at intersections
- [ ] Different building styles (residential, commercial, skyscrapers)
- [ ] Weather effects (rain, snow)
- [ ] Sound effects (traffic, ambient city sounds)
- [ ] First-person walking mode
- [ ] Customizable city parameters via UI

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- Icons and helpers from [Drei](https://github.com/pmndrs/drei)
