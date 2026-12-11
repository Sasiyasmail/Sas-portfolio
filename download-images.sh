#!/bin/sh
# Downloads the playground media and the hero pin (still hosted on Framer) into assets/media.
cd "$(dirname "$0")/assets/media" || exit 1
[ -f "hero-pin.jpeg" ] || curl -fsSL -o "hero-pin.jpeg" "https://framerusercontent.com/images/7H99qOmhjBuRWL3wS1Qm8kUK8.jpeg?scale-down-to=2048" && echo "✓ hero-pin.jpeg"
[ -f "playground-01.png" ] || curl -fsSL -o "playground-01.png" "https://framerusercontent.com/images/bl8Q9FmAxdpj3aJN8htcWMu60s.png?scale-down-to=2048" && echo "✓ playground-01.png"
[ -f "playground-02.mp4" ] || curl -fsSL -o "playground-02.mp4" "https://framerusercontent.com/assets/uKDJ9GBdkMALmEtQkrvzdXZx2Y.mp4" && echo "✓ playground-02.mp4"
[ -f "playground-03.png" ] || curl -fsSL -o "playground-03.png" "https://framerusercontent.com/images/UUQ4ygviXv5K5q9h2UNqpAKcBA.png?scale-down-to=2048" && echo "✓ playground-03.png"
[ -f "playground-04.mp4" ] || curl -fsSL -o "playground-04.mp4" "https://framerusercontent.com/assets/KCZrKeEtCEr5wmyEoIbilpZFYA.mp4" && echo "✓ playground-04.mp4"
[ -f "playground-05.png" ] || curl -fsSL -o "playground-05.png" "https://framerusercontent.com/images/cH9HUlcxT4haivlO4xEfWLpdk.png?scale-down-to=2048" && echo "✓ playground-05.png"
[ -f "playground-06.png" ] || curl -fsSL -o "playground-06.png" "https://framerusercontent.com/images/ROCyMmKQFPDMdN5JRKrqbBv4vg.png?scale-down-to=2048" && echo "✓ playground-06.png"
[ -f "playground-07.mp4" ] || curl -fsSL -o "playground-07.mp4" "https://framerusercontent.com/assets/tSBfItHTMFDFhMixEPJ4uICmQ.mp4" && echo "✓ playground-07.mp4"
[ -f "playground-08.png" ] || curl -fsSL -o "playground-08.png" "https://framerusercontent.com/images/iWJorcEQ38merw3Y3nQd7Ub0c38.png?scale-down-to=2048" && echo "✓ playground-08.png"
[ -f "playground-09.png" ] || curl -fsSL -o "playground-09.png" "https://framerusercontent.com/images/FGvgRfWtQRIrgDlDUa8XMYASeRk.png?scale-down-to=2048" && echo "✓ playground-09.png"
[ -f "playground-10.jpg" ] || curl -fsSL -o "playground-10.jpg" "https://framerusercontent.com/images/o0voYCab2y2stJEC08ESTcez8.jpg?scale-down-to=2048" && echo "✓ playground-10.jpg"
[ -f "playground-11.jpg" ] || curl -fsSL -o "playground-11.jpg" "https://framerusercontent.com/images/PyXVyZeZTk1DWyXOZVOsoRpAT5A.jpg?scale-down-to=2048" && echo "✓ playground-11.jpg"
[ -f "playground-12.jpg" ] || curl -fsSL -o "playground-12.jpg" "https://framerusercontent.com/images/TNEBwlhYsp4aDvP2EiWJ6AnWDU.jpg?scale-down-to=2048" && echo "✓ playground-12.jpg"
[ -f "playground-13.jpg" ] || curl -fsSL -o "playground-13.jpg" "https://framerusercontent.com/images/v9by2y3t7Fgrb9sTYB57w099Lk.jpg?scale-down-to=2048" && echo "✓ playground-13.jpg"
[ -f "playground-14.jpg" ] || curl -fsSL -o "playground-14.jpg" "https://framerusercontent.com/images/Hhqb6e3FMAW5LJAIbJ1sxl6Dnhg.jpg?scale-down-to=2048" && echo "✓ playground-14.jpg"
