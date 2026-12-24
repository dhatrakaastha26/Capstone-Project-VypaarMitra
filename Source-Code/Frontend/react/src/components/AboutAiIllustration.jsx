const LOOP_DURATION = 14.0;

function hasWebGLSupport() {
  if (typeof document === 'undefined') return true;
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(
      testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

/**
 * Smooth, loop-friendly 3D cartoon animation for the About Us section:
 * 1. Human character sits comfortably looking forward with a curious expression.
 * 2. Laptop drops smoothly from above onto the desk with a subtle bounce.
 * 3. Futuristic AI robot glides in from the right and stands beside the laptop.
 * 4. Robot waves and points to the laptop; human reacts with surprise, then happily interacts.
 * 5. Laptop AI interface lights up with glowing accents and floating 3D AI icons.
 */
function AboutAiIllustration() {
  const containerRef = useRef(null);
  const [webglSupported] = useState(hasWebGLSupport);

  useEffect(() => {
    if (!webglSupported) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const canvasEl = renderer.domElement;
    canvasEl.className = 'vm-ai-stage__canvas';
    container.appendChild(canvasEl);

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 16 / 11, 0.1, 30);

    // Studio Lighting (Warm key + cool slate fill + champagne gold rim + screen glow)
    const hemiLight = new THREE.HemisphereLight(0xfff9f0, 0x213a56, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.85);
    keyLight.position.set(2.8, 5.2, 3.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -1.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    fillLight.position.set(-3.5, 2.5, 2.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xcdaa80, 0.9);
    rimLight.position.set(-1.2, 3.4, -3.5);
    scene.add(rimLight);

    // Soft transparent floor shadow catcher so the scene blends into any website background
    const shadowFloor = new THREE.Mesh(
      new THREE.CircleGeometry(3.6, 48),
      new THREE.ShadowMaterial({ opacity: 0.16, color: 0x0f1e3f })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.set(0.15, 0, 0.15);
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Screen UI texture & glow light
    const screenData = createLaptopScreenTexture();
    const screenPointLight = new THREE.PointLight(0x38bdf8, 0, 2.8, 2);
    screenPointLight.position.set(-0.08, 1.05, 0.42);
    scene.add(screenPointLight);

    // Build 3D actors
    const chair = createChair();
    chair.group.position.set(-0.76, 0, -0.14);
    chair.group.rotation.y = 0.34;
    scene.add(chair.group);

    const human = createHuman();
    human.group.position.set(-0.76, 0, -0.14);
    human.group.rotation.y = 0.34;
    scene.add(human.group);

    const deskAndLaptop = createDeskAndLaptop(screenData.texture);
    deskAndLaptop.deskGroup.position.set(-0.08, 0, 0.34);
    deskAndLaptop.deskGroup.rotation.y = 0.16;
    scene.add(deskAndLaptop.deskGroup);

    // Place laptop inside deskGroup coordinate space so it lands squarely on tabletop
    deskAndLaptop.laptopGroup.position.set(-0.04, 0.76, 0.02);
    deskAndLaptop.deskGroup.add(deskAndLaptop.laptopGroup);

    const robot = createRobot();
    robot.group.position.set(5.2, 0, 0.16);
    robot.group.rotation.y = -0.52;
    scene.add(robot.group);

    const floating = createFloatingIcons();
    scene.add(floating.group);

    // Pointer parallax state
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    // Responsive sizing
    let currentAspect = 16 / 11;
    const handleResize = () => {
      const width = container.clientWidth || 460;
      const height = container.clientHeight || 320;
      currentAspect = width / height;
      camera.aspect = currentAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Visibility & off-screen pause for clean performance
    let isVisible = true;
    let isTabVisible = !document.hidden;
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry ? entry.isIntersecting : true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Animation update for a given loop time t in [0, LOOP_DURATION)
    const camLookTarget = new THREE.Vector3();
    const updateScene = (t, totalElapsed) => {
      // Smooth pointer interpolation
      pointer.x = lerp(pointer.x, pointer.targetX, 0.06);
      pointer.y = lerp(pointer.y, pointer.targetY, 0.06);

      // Phase weights
      const camExpand = smoothstep(1.3, 3.8, t) * (1 - smoothstep(12.2, 13.7, t));
      const laptopIn = smoothstep(1.45, 1.55, t);
      const laptopExit = smoothstep(12.3, 13.45, t);

      // 1. Camera framing: centers on curious human at start, smoothly expands for laptop + robot
      const aspectPullback = currentAspect < 1.15 ? 0.85 : currentAspect < 1.35 ? 0.35 : 0;
      const camX = lerp(-0.52, 0.14, easeInOutCubic(camExpand)) + pointer.x * 0.14;
      const camY = lerp(1.34, 1.48, easeInOutCubic(camExpand)) - pointer.y * 0.08;
      const camZ = lerp(3.15, 3.85, easeInOutCubic(camExpand)) + aspectPullback;
      camera.position.set(camX, camY, camZ);

      camLookTarget.set(
        lerp(-0.62, 0.12, easeInOutCubic(camExpand)),
        lerp(0.95, 0.96, easeInOutCubic(camExpand)),
        0.08
      );
      camera.lookAt(camLookTarget);

      // 2. Laptop drop with subtle bounce & lid opening
      if (t < 1.45 || t > 13.5) {
        deskAndLaptop.laptopGroup.visible = false;
        deskAndLaptop.laptopGroup.position.y = 4.6;
        deskAndLaptop.impactRingMat.opacity = 0;
      } else if (t < 12.25) {
        deskAndLaptop.laptopGroup.visible = true;
        const dropT = clamp01((t - 1.5) / 1.15);
        const bounceVal = easeOutBounce(dropT);
        deskAndLaptop.laptopGroup.position.y = lerp(4.6, 0.76, bounceVal);

        // Micro squash-stretch right on primary landing impact (dropT ~ 0.36)
        const impactWindow = Math.exp(-Math.pow((dropT - 0.37) / 0.06, 2));
        deskAndLaptop.laptopGroup.scale.set(
          1 + 0.06 * impactWindow,
          1 - 0.08 * impactWindow,
          1 + 0.06 * impactWindow
        );

        // Lid smoothly opens from semi-closed during drop to viewing angle
        const lidOpenT = easeOutBack(clamp01((t - 1.85) / 0.95), 1.2);
        deskAndLaptop.lidGroup.rotation.x = lerp(0.55, -0.24, lidOpenT);

        // Subtle golden impact ripple on desk
        const ringT = clamp01((t - 1.92) / 0.75);
        if (ringT > 0 && ringT < 1) {
          const ringScale = lerp(0.65, 2.25, easeOutCubic(ringT));
          deskAndLaptop.impactRing.scale.setScalar(ringScale);
          deskAndLaptop.impactRingMat.opacity = (1 - ringT) * 0.55;
        } else {
          deskAndLaptop.impactRingMat.opacity = 0;
        }
      } else {
        // Smooth loop-reset exit upward
        deskAndLaptop.laptopGroup.visible = true;
        const upT = easeInOutCubic(laptopExit);
        deskAndLaptop.laptopGroup.position.y = lerp(0.76, 4.6, upT);
        deskAndLaptop.laptopGroup.scale.setScalar(1 - upT * 0.25);
        deskAndLaptop.lidGroup.rotation.x = lerp(-0.24, 0.55, upT);
        deskAndLaptop.impactRingMat.opacity = 0;
      }

      // 3. Robot entrance from right, hover bob, wave & point
      const robotEnterT = easeOutCubic(clamp01((t - 2.85) / 1.55));
      const robotExitT = easeInOutCubic(clamp01((t - 12.15) / 1.35));
      const robotX =
        t < 2.85
          ? 5.2
          : t < 12.15
          ? lerp(5.2, 1.02, robotEnterT)
          : lerp(1.02, 5.2, robotExitT);

      robot.group.visible = t >= 2.8 && t <= 13.55;
      robot.group.position.x = robotX;
      robot.group.rotation.y = lerp(-1.05, -0.52, robotEnterT);

      const hoverBob = Math.sin(totalElapsed * 2.8) * 0.032;
      robot.body.position.y = 0.22 + hoverBob;
      // Slight flight tilt while entering/exiting
      const flightTilt =
        t < 4.5 ? 0.14 * (1 - robotEnterT) : t > 12.1 ? -0.14 * robotExitT : 0;
      robot.body.rotation.z = flightTilt;
      robot.hoverGlowMat.opacity = 0.42 + 0.16 * Math.sin(totalElapsed * 4.0);
      robot.hoverShadowDisc.scale.setScalar(1 - hoverBob * 2.2);

      // Robot waving (outer leftArm) & pointing (inner rightArm)
      const waveWeight = smoothstep(4.4, 4.75, t) * (1 - smoothstep(5.65, 6.05, t));
      const pointWeight = smoothstep(5.35, 5.85, t) * (1 - smoothstep(11.75, 12.45, t));
      const waveAngle = Math.sin((t - 4.4) * 13.5) * 0.34 * waveWeight;

      robot.leftArm.shoulder.rotation.z = lerp(0.14, 2.38, waveWeight) + waveAngle;
      robot.leftArm.shoulder.rotation.x = lerp(0.05, -0.2, waveWeight);
      robot.leftArm.elbow.rotation.z = lerp(0.12, 0.38, waveWeight);

      // Right arm points smoothly toward laptop screen, with gentle helpful micro-motion in Stage 5
      const collabBob = pointWeight * Math.sin(totalElapsed * 2.6) * 0.05;
      robot.rightArm.shoulder.rotation.z = lerp(-0.14, -0.95, pointWeight) + collabBob;
      robot.rightArm.shoulder.rotation.x = lerp(0.05, -0.68, pointWeight);
      robot.rightArm.elbow.rotation.x = lerp(-0.18, -0.25, pointWeight);

      // Robot head & expressive eyes
      const robotLookAtHuman = smoothstep(4.4, 4.9, t) * (1 - smoothstep(11.8, 12.4, t));
      robot.head.rotation.y = lerp(0.08, -0.18, robotLookAtHuman);
      robot.head.rotation.z = -0.12 * waveWeight + 0.05 * Math.sin(totalElapsed * 1.9) * pointWeight;
      robot.head.rotation.x = lerp(0, 0.06, pointWeight);

      const robotBlinkCycle = (totalElapsed + 1.2) % 3.8;
      const robotBlink = robotBlinkCycle > 3.66 ? 0.15 : 1.0;
      const happyEyeScaleY = waveWeight > 0.2 ? 0.55 : 1.0;
      robot.leftEye.scale.y = happyEyeScaleY * robotBlink;
      robot.rightEye.scale.y = happyEyeScaleY * robotBlink;

      const corePulse = 1.25 + 0.45 * Math.sin(totalElapsed * 4.5);
      robot.cyanGlowMat.emissiveIntensity = corePulse;

      // 4. Human character animation: curious -> watches drop -> surprised -> happy typing
      const breathe = Math.sin(totalElapsed * 2.2);
      const watchDrop = smoothstep(1.65, 2.2, t) * (1 - smoothstep(4.5, 4.9, t));
      const surpriseWeight = smoothstep(4.65, 5.05, t) * (1 - smoothstep(5.9, 6.45, t));
      const workWeight = smoothstep(6.05, 7.05, t) * (1 - smoothstep(11.85, 12.75, t));

      // Torso lean: comfortable -> slight surprise lean-back -> engaged forward typing lean
      human.torso.rotation.x =
        0.018 * breathe - 0.14 * surpriseWeight + 0.13 * workWeight;
      human.torso.rotation.y = lerp(0, 0.08, surpriseWeight) + lerp(0, -0.02, workWeight);

      // Head orientation: curious forward look (-0.30 rad) -> watch laptop -> surprise at robot -> focus on laptop
      let headYaw = -0.3;
      let headPitch = 0.02 * breathe;
      let headRoll = 0.08 * (1 - smoothstep(1.4, 2.1, t)); // cute curious tilt at start!

      headYaw = lerp(headYaw, -0.05, watchDrop);
      headPitch = lerp(headPitch, 0.15, watchDrop);

      headYaw = lerp(headYaw, 0.34, surpriseWeight);
      headPitch = lerp(headPitch, -0.06, surpriseWeight);
      headRoll = lerp(headRoll, -0.06, surpriseWeight);

      headYaw = lerp(headYaw, -0.02, workWeight);
      headPitch = lerp(headPitch, 0.17 + 0.035 * Math.sin(totalElapsed * 3.0), workWeight);
      headRoll = lerp(headRoll, 0.02 * Math.sin(totalElapsed * 1.5), workWeight);

      human.head.rotation.set(headPitch, headYaw, headRoll);

      // Blink & facial expressions
      const blinkCycle = totalElapsed % 3.6;
      const blinkScale = blinkCycle > 3.46 ? 0.12 : 1.0;
      const eyeOpenBoost = 1 + 0.18 * surpriseWeight;
      human.leftEye.scale.set(eyeOpenBoost, eyeOpenBoost * blinkScale, 1);
      human.rightEye.scale.set(eyeOpenBoost, eyeOpenBoost * blinkScale, 1);

      // Curious raised left eyebrow initially -> both eyebrows shoot up in surprise -> relaxed happy brows
      const curiousBrowLift = (1 - smoothstep(1.4, 2.1, t)) * 0.014;
      const surpriseBrowLift = surpriseWeight * 0.028;
      human.leftEyebrow.position.y = 0.095 + curiousBrowLift + surpriseBrowLift;
      human.rightEyebrow.position.y = 0.095 + curiousBrowLift * 0.4 + surpriseBrowLift;
      human.leftEyebrow.rotation.z = Math.PI / 2 + curiousBrowLift * 8;

      const isSurprised = surpriseWeight > 0.35;
      human.surprisedMouth.visible = isSurprised;
      human.smileMouth.visible = !isSurprised;
      if (isSurprised) {
        const s = 0.65 + 0.45 * surpriseWeight;
        human.surprisedMouth.scale.set(0.85 * s, 1.15 * s, 0.5);
      } else {
        // Subtle small curious smile at start -> big cheerful smile during interaction
        const smileScale = lerp(0.78, 1.15, workWeight);
        human.smileMouth.scale.set(smileScale, smileScale, 1);
      }

      // Human arms: resting on lap -> surprised lift -> typing gently on laptop
      const typingL = workWeight * Math.sin(totalElapsed * 9.5) * 0.08;
      const typingR = workWeight * Math.sin(totalElapsed * 9.5 + Math.PI) * 0.08;

      const restShoulderX = -0.32;
      const restElbowX = -0.82;
      const surpriseShoulderX = -0.58;
      const surpriseElbowX = -1.12;
      const typeShoulderX = -0.78;
      const typeElbowX = -0.72;

      let lShoulderX = lerp(restShoulderX, surpriseShoulderX, surpriseWeight);
      let lElbowX = lerp(restElbowX, surpriseElbowX, surpriseWeight);
      lShoulderX = lerp(lShoulderX, typeShoulderX, workWeight) + typingL;
      lElbowX = lerp(lElbowX, typeElbowX, workWeight) - typingL * 0.7;

      let rShoulderX = lerp(restShoulderX, surpriseShoulderX, surpriseWeight);
      let rElbowX = lerp(restElbowX, surpriseElbowX, surpriseWeight);
      rShoulderX = lerp(rShoulderX, typeShoulderX, workWeight) + typingR;
      rElbowX = lerp(rElbowX, typeElbowX, workWeight) - typingR * 0.7;

      human.leftArm.shoulder.rotation.set(lShoulderX, 0, lerp(0.08, -0.14, workWeight));
      human.leftArm.elbow.rotation.set(lElbowX, 0, 0);

      human.rightArm.shoulder.rotation.set(rShoulderX, 0, lerp(-0.08, 0.14, workWeight));
      human.rightArm.elbow.rotation.set(rElbowX, 0, 0);

      // 5. Final scene: Laptop AI screen power, glow & floating AI icons
      const screenPower =
        laptopIn *
        smoothstep(6.25, 7.25, t) *
        (1 - smoothstep(11.75, 12.45, t));

      screenData.draw(screenPower, totalElapsed);
      deskAndLaptop.screenMat.emissiveIntensity = 1.22 * screenPower;
      screenPointLight.intensity = 1.45 * screenPower;

      const iconsPower =
        smoothstep(6.95, 7.85, t) * (1 - smoothstep(11.65, 12.35, t));
      floating.items.forEach((item, idx) => {
        const staggered = clamp01((iconsPower - idx * 0.08) / 0.7);
        const popScale = staggered > 0 ? easeOutBack(staggered, 1.45) : 0.001;
        item.cardGroup.scale.setScalar(Math.max(0.001, popScale));
        item.mat.opacity = staggered * 0.96;
        item.cardGroup.position.y =
          item.basePos.y + Math.sin(totalElapsed * 2.1 + item.phase) * 0.055;
        item.cardGroup.rotation.y = Math.sin(totalElapsed * 1.15 + item.phase) * 0.22;
        item.gem.rotation.y = totalElapsed * 1.8 + item.phase;
        item.gem.rotation.x = Math.sin(totalElapsed * 1.4 + item.phase) * 0.35;
      });

      // Rising glowing AI motes
      floating.particleMat.opacity = iconsPower * 0.75;
      if (iconsPower > 0.01) {
        const posAttr = floating.particleGeo.attributes.position;
        floating.particleSeeds.forEach((seed, i) => {
          const drift = ((totalElapsed * seed.speed + seed.phase) % 1.0);
          posAttr.setXYZ(
            i,
            seed.px + Math.sin(totalElapsed * 1.5 + seed.phase) * 0.08,
            seed.py + drift * 0.55,
            seed.pz + Math.cos(totalElapsed * 1.2 + seed.phase) * 0.06
          );
        });
        posAttr.needsUpdate = true;
      }
    };

    if (prefersReducedMotion) {
      // Static, polished Stage 5 collaborative frame for reduced-motion accessibility
      updateScene(9.2, 9.2);
      renderer.render(scene, camera);
    }

    let rafId = 0;
    let lastNow = performance.now();
    let elapsedTotal = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      if (!isVisible || !isTabVisible) {
        return;
      }

      elapsedTotal += dt;
      const loopTime = elapsedTotal % LOOP_DURATION;
      updateScene(loopTime, elapsedTotal);
      renderer.render(scene, camera);
    };

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);

      // Clean GPU memory disposal
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      screenData.texture.dispose();
      floating.textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [webglSupported]);

  if (!webglSupported) {
    return (
      <div
        className="vm-ai-stage vm-ai-stage--fallback"
        role="img"
        aria-label="3D interactive AI collaboration illustration showing an entrepreneur working with an AI assistant on a laptop."
      >
        <div className="vm-ai-stage__fallback-badge">
          <i className="bi bi-cpu"></i>
          <span>VyapaarMitra AI Collaboration</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="vm-ai-stage"
      role="img"
      aria-label="3D animated scene of an entrepreneur sitting comfortably as a laptop drops in and a futuristic AI robot waves, points to the screen, and collaborates with floating AI icons."
    />
  );
}

export default AboutAiIllustration;
