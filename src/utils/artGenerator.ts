import type { 
  GeneratedArt, 
  NFTTraits, 
  BackgroundTrait, 
  NFTMetadata, 
  NFTAttribute 
} from '../types';

export const generatePersonalizedArt = (walletAddress: string): GeneratedArt => {
  const seed: string = walletAddress.toLowerCase();
  const addressBytes: string = seed.slice(2); // Remove '0x'
  
  const traits: NFTTraits = {
    background: getBackgroundFromAddress(addressBytes),
    primaryColor: getPrimaryColorFromAddress(addressBytes),
    pattern: getPatternFromAddress(addressBytes),
    shape: getShapeFromAddress(addressBytes),
    size: getSizeFromAddress(addressBytes),
    animation: getAnimationFromAddress(addressBytes)
  };
  
  return {
    traits,
    svg: generateSVGArt(traits, seed),
    metadata: generateMetadata(traits, walletAddress)
  };
};

const getBackgroundFromAddress = (addressBytes: string): BackgroundTrait => {
  const backgrounds: BackgroundTrait[] = [
    { name: 'Cosmic Purple', gradient: 'linear-gradient(45deg, #667eea 0%, #764ba2 100%)' },
    { name: 'Ocean Blue', gradient: 'linear-gradient(45deg, #009ffd 0%, #2a2a72 100%)' },
    { name: 'Sunset Orange', gradient: 'linear-gradient(45deg, #fa709a 0%, #fee140 100%)' },
    { name: 'Forest Green', gradient: 'linear-gradient(45deg, #56ab2f 0%, #a8e6cf 100%)' },
    { name: 'Fire Red', gradient: 'linear-gradient(45deg, #ff416c 0%, #ff4b2b 100%)' },
    { name: 'Golden Hour', gradient: 'linear-gradient(45deg, #f7971e 0%, #ffd200 100%)' }
  ];
  
  const index: number = parseInt(addressBytes.slice(0, 2), 16) % backgrounds.length;
  return backgrounds[index];
};

const getPrimaryColorFromAddress = (addressBytes: string): string => {
  const colors: string[] = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
  const index: number = parseInt(addressBytes.slice(2, 4), 16) % colors.length;
  return colors[index];
};

const getPatternFromAddress = (addressBytes: string): string => {
  const patterns: string[] = ['circles', 'triangles', 'hexagons', 'waves', 'spiral', 'geometric'];
  const index: number = parseInt(addressBytes.slice(4, 6), 16) % patterns.length;
  return patterns[index];
};

const getShapeFromAddress = (addressBytes: string): string => {
  const shapes: string[] = ['star', 'diamond', 'flower', 'abstract', 'mandala', 'crystal'];
  const index: number = parseInt(addressBytes.slice(6, 8), 16) % shapes.length;
  return shapes[index];
};

const getSizeFromAddress = (addressBytes: string): string => {
  const sizes: string[] = ['small', 'medium', 'large'];
  const value: number = parseInt(addressBytes.slice(8, 10), 16);
  if (value < 85) return sizes[0];
  if (value < 170) return sizes[1];
  return sizes[2];
};

const getAnimationFromAddress = (addressBytes: string): string => {
  const animations: string[] = ['pulse', 'rotate', 'float', 'glow', 'none'];
  const index: number = parseInt(addressBytes.slice(10, 12), 16) % animations.length;
  return animations[index];
};

const generateSVGArt = (traits: NFTTraits, seed: string): string => {
  const width: number = 400;
  const height: number = 400;
  
  const random = (index: number): number => {
    const hash: string = seed + index.toString();
    let hashNum: number = 0;
    for (let i = 0; i < hash.length; i++) {
      hashNum = ((hashNum << 5) - hashNum + hash.charCodeAt(i)) & 0xffffffff;
    }
    return Math.abs(hashNum) / 0xffffffff;
  };
  
  let svg: string = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;
  
  // Background gradient
  svg += `<defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">`;
  svg += `<stop offset="0%" style="stop-color:${traits.primaryColor};stop-opacity:0.8"/>`;
  svg += `<stop offset="100%" style="stop-color:${traits.primaryColor};stop-opacity:0.3"/>`;
  svg += `</linearGradient></defs>`;
  svg += `<rect width="100%" height="100%" fill="url(#bg)"/>`;
  
  // Generate pattern based on traits
  switch (traits.pattern) {
    case 'circles':
      for (let i = 0; i < 20; i++) {
        const x: number = random(i) * width;
        const y: number = random(i + 100) * height;
        const r: number = random(i + 200) * 30 + 10;
        const opacity: number = random(i + 300) * 0.7 + 0.3;
        svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="${traits.primaryColor}" opacity="${opacity}"/>`;
      }
      break;
      
    case 'triangles':
      for (let i = 0; i < 15; i++) {
        const x: number = random(i) * width;
        const y: number = random(i + 100) * height;
        const size: number = random(i + 200) * 40 + 20;
        svg += `<polygon points="${x},${y} ${x + size},${y + size} ${x - size},${y + size}" fill="${traits.primaryColor}" opacity="0.6"/>`;
      }
      break;
      
    case 'hexagons':
      const hexSize: number = traits.size === 'large' ? 40 : traits.size === 'medium' ? 30 : 20;
      for (let i = 0; i < 12; i++) {
        const x: number = random(i) * width;
        const y: number = random(i + 100) * height;
        svg += createHexagon(x, y, hexSize, traits.primaryColor);
      }
      break;
      
    default:
      for (let i = 0; i < 10; i++) {
        const x: number = random(i) * width;
        const y: number = random(i + 100) * height;
        const w: number = random(i + 200) * 60 + 20;
        const h: number = random(i + 300) * 60 + 20;
        svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${traits.primaryColor}" opacity="0.5"/>`;
      }
  }
  
  // Add animation if specified
  if (traits.animation !== 'none') {
    svg += `<style>
      svg { animation: ${traits.animation} 3s ease-in-out infinite; }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
      @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
      @keyframes glow { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.2); } }
    </style>`;
  }
  
  svg += '</svg>';
  return svg;
};

const createHexagon = (cx: number, cy: number, size: number, color: string): string => {
  const points: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle: number = (Math.PI / 3) * i;
    const x: number = cx + size * Math.cos(angle);
    const y: number = cy + size * Math.sin(angle);
    points.push(`${x},${y}`);
  }
  return `<polygon points="${points.join(' ')}" fill="${color}" opacity="0.6"/>`;
};

const generateMetadata = (traits: NFTTraits, walletAddress: string): NFTMetadata => {
  const attributes: NFTAttribute[] = [
    { trait_type: "Background", value: traits.background.name },
    { trait_type: "Primary Color", value: traits.primaryColor },
    { trait_type: "Pattern", value: traits.pattern },
    { trait_type: "Shape", value: traits.shape },
    { trait_type: "Size", value: traits.size },
    { trait_type: "Animation", value: traits.animation },
    { trait_type: "Wallet Hash", value: walletAddress.slice(0, 10) + "..." }
  ];

  return {
    name: `Personalized Art #${walletAddress.slice(-4)}`,
    description: `A unique generative art piece personalized for wallet ${walletAddress}. This NFT's characteristics are deterministically generated from your wallet address, making it truly yours.`,
    attributes,
    generated_for: walletAddress,
    generation_algorithm: "Wallet-based deterministic generation"
  };
};
