import { useRef, useEffect } from 'react'
import * as THREE from 'three'

export default function ThreeBackground() {
  const mountRef = useRef(null)

  useEffect(() => {
    const currentMount = mountRef.current
    if (!currentMount) return

    // --- Scene Setup ---
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x050508)
    scene.fog = new THREE.FogExp2(0x050508, 0.0015)

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      1,
      2000
    )
    camera.position.z = 400

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    currentMount.appendChild(renderer.domElement)

    // --- Antigravity Dashes (Radial Lines) ---
    // The exact look: small glowing dashes pointing outwards from the center.
    const dashCount = 2000
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(dashCount * 2 * 3) // 2 vertices per line, 3 coords
    const colors = new Float32Array(dashCount * 2 * 3)
    
    // Theme colors: Antigravity blue & subtle purple variations
    const color1 = new THREE.Color(0x60a5fa) // Light blue
    const color2 = new THREE.Color(0x8b5cf6) // Purple
    const color3 = new THREE.Color(0x93c5fd) // Very light blue

    for (let i = 0; i < dashCount; i++) {
        // Random spherical coordinates
        const r = 50 + Math.random() * 800
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos((Math.random() * 2) - 1)

        // Calculate point 1 (inner)
        const x1 = r * Math.sin(phi) * Math.cos(theta)
        const y1 = r * Math.sin(phi) * Math.sin(theta)
        const z1 = r * Math.cos(phi)

        // Dash length based on distance (closer bits are shorter)
        const dashLength = 2 + Math.random() * 6
        
        // Calculate point 2 (outer, extending radially)
        const x2 = (r + dashLength) * Math.sin(phi) * Math.cos(theta)
        const y2 = (r + dashLength) * Math.sin(phi) * Math.sin(theta)
        const z2 = (r + dashLength) * Math.cos(phi)

        // Set vertices
        const idx = i * 6
        positions[idx]   = x1; positions[idx+1] = y1; positions[idx+2] = z1
        positions[idx+3] = x2; positions[idx+4] = y2; positions[idx+5] = z2

        // Set colors (fade the trail end slightly)
        const c = Math.random() < 0.2 ? color2 : (Math.random() < 0.5 ? color3 : color1)
        
        colors[idx]   = c.r; colors[idx+1] = c.g; colors[idx+2] = c.b
        
        // Make the outer tip slightly darker so it looks like it's fading into space
        colors[idx+3] = c.r * 0.3; colors[idx+4] = c.g * 0.3; colors[idx+5] = c.b * 0.3
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    })

    const dashSystem = new THREE.LineSegments(geometry, material)
    scene.add(dashSystem)

    // --- Floating Dust/Stars ---
    // Add some soft generic points mixed in for depth
    const dustGeometry = new THREE.BufferGeometry()
    const dustCount = 800
    const dustPos = new Float32Array(dustCount * 3)
    for(let i=0; i < dustCount * 3; i++) {
        dustPos[i] = (Math.random() - 0.5) * 1200
    }
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
    const dustMaterial = new THREE.PointsMaterial({
        color: 0xa8a2f4,
        size: 1.5,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending
    })
    const dustSystem = new THREE.Points(dustGeometry, dustMaterial)
    scene.add(dustSystem)

    // --- Mouse Interaction ---
    let mouseX = 0
    let mouseY = 0
    let targetX = 0
    let targetY = 0
    const windowHalfX = window.innerWidth / 2
    const windowHalfY = window.innerHeight / 2

    const onDocumentMouseMove = (event) => {
      mouseX = (event.clientX - windowHalfX) * 0.05
      mouseY = (event.clientY - windowHalfY) * 0.05
    }

    document.addEventListener('mousemove', onDocumentMouseMove)

    // --- Animation Loop ---
    let animationFrameId
    let time = 0

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      time += 0.001

      // Smooth camera interpolation
      targetX = mouseX * 2
      targetY = mouseY * 2
      
      camera.position.x += (targetX - camera.position.x) * 0.02
      camera.position.y += (-targetY - camera.position.y) * 0.02
      camera.lookAt(scene.position)

      // Very slow, majestic rotation of the whole field
      dashSystem.rotation.y = time * 0.5
      dashSystem.rotation.z = time * 0.2
      
      dustSystem.rotation.y = time * 0.3
      dustSystem.rotation.x = time * 0.1

      // Pulse opacity slightly
      material.opacity = 0.6 + Math.sin(time * 10) * 0.2

      renderer.render(scene, camera)
    }

    animate()

    // --- Handle Resize ---
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    window.addEventListener('resize', handleResize)

    // --- Cleanup ---
    return () => {
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('mousemove', onDocumentMouseMove)
      cancelAnimationFrame(animationFrameId)
      if (currentMount) {
        currentMount.removeChild(renderer.domElement)
      }
      geometry.dispose()
      material.dispose()
      dustGeometry.dispose()
      dustMaterial.dispose()
    }
  }, [])

  return (
    <div 
      ref={mountRef} 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        pointerEvents: 'none',
        background: '#050508'
      }} 
    />
  )
}
