import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox, MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';

interface TarotCardProps {
  cardId: number;
  name: string;
  isReversed?: boolean;
  targetPosition: [number, number, number];
  isFlipped: boolean;
  isDealt: boolean;
  onClick: () => void;
}

const TarotCard: React.FC<TarotCardProps> = ({
  name,
  isReversed = false,
  targetPosition,
  isFlipped,
  isDealt,
  onClick,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  
  const deckPosition = new THREE.Vector3(0, -5, -2);
  const targetPos = new THREE.Vector3(...targetPosition);
  
  const targetRotationY = isFlipped ? Math.PI : 0;
  const targetRotationZ = isReversed ? Math.PI : 0;
  
  useFrame((state) => {
    if (groupRef.current) {
      const destination = isDealt ? targetPos : deckPosition;
      groupRef.current.position.lerp(destination, 0.08);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotationY, 0.12);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotationZ, 0.12);
      
      const hoverHeight = isFlipped ? 0.6 : 0;
      groupRef.current.position.y += THREE.MathUtils.lerp(0, hoverHeight, 0.1);

      if (isDealt) {
        groupRef.current.position.y += Math.sin(state.clock.elapsedTime * 2 + targetPosition[0]) * 0.003;
      }
    }
  });

  return (
    <group ref={groupRef} onClick={(e) => {
      e.stopPropagation();
      if (isDealt) onClick();
    }}>
      {/* 卡牌主體 */}
      <RoundedBox args={[2.5, 4, 0.15]} radius={0.08} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} attach="material-0" />
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} attach="material-1" />
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} attach="material-2" />
        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} attach="material-3" />
        
        {/* 牌背 (+Z): 深藍金色紋理 */}
        <meshStandardMaterial color="#1a2a6c" roughness={0.5} metalness={0.5} attach="material-4" />
        
        {/* 牌面 (-Z): 改為更溫潤的淺米色，提高與文字的對比 */}
        <meshStandardMaterial color="#fffaf0" roughness={0.2} metalness={0} attach="material-5" />
      </RoundedBox>

      {/* 牌面內容 (在 -Z 面) */}
      <group position={[0, 0, -0.082]} rotation={[0, Math.PI, 0]}>
        {/* 背景裝飾微光 */}
        <mesh position={[0, 0, 0.001]}>
          <planeGeometry args={[2.2, 3.7]} />
          <MeshWobbleMaterial factor={0.02} speed={1} color="#f3e5ab" opacity={0.3} transparent />
        </mesh>
        
        {/* 牌名 - 使用極深褐色 (#1a0f00) 並增加字重與描邊感 */}
        <Text 
          fontSize={0.3} 
          color="#1a0f00" 
          position={[0, -1.4, 0.02]} 
          maxWidth={2.2} 
          textAlign="center"
          fontWeight="bold"
          outlineWidth={0.02}
          outlineColor="#ffffff" // 白色描邊讓文字更銳利
        >
          {name}
        </Text>
        
        {/* 卡牌圖標 - 稍微放大增加視覺重心 */}
        <Text fontSize={1.6} position={[0, 0.2, 0.02]}>🔮</Text>

        {/* 裝飾框線 - 加深顏色以提升層次感 */}
        <mesh position={[0, 0, 0.01]}>
          <ringGeometry args={[1.0, 1.08, 4]} rotation={[0, 0, Math.PI / 4]} />
          <meshBasicMaterial color="#8b4513" transparent opacity={0.4} />
        </mesh>
      </group>

      {/* 牌背內容 (在 +Z 面) */}
      <group position={[0, 0, 0.082]}>
        <Text fontSize={0.8} color="#d4af37">✺</Text>
        <mesh position={[0, 0, -0.001]}>
          <ringGeometry args={[0.9, 1.0, 32]} />
          <meshBasicMaterial color="#d4af37" transparent opacity={0.4} />
        </mesh>
      </group>
    </group>
  );
};

export default TarotCard;
