import { WaveState, PolarizationType, Handedness, PropagationDirection } from '../types';

export const normalizeAngle = (angle: number): number => {
  let result = angle % 360;
  if (result < 0) result += 360;
  return result;
};

export const degToRad = (deg: number) => deg * (Math.PI / 180);
export const radToDeg = (rad: number) => rad * (180 / Math.PI);

export const analyzePolarization = (state: WaveState) => {
  const { Ex, Ey, phiX, phiY, direction } = state;
  
  // Phase difference delta = phi_y - phi_x
  // We normalize to range [-180, 180] for easier logic
  let delta = normalizeAngle(phiY - phiX);
  if (delta > 180) delta -= 360;

  const epsilon = 1.0; // Tolerance for floating point comparisons in degrees
  const ampEpsilon = 0.01; // Tolerance for amplitude

  let type = PolarizationType.ELLIPTICAL;
  let handedness = Handedness.NONE;
  let tiltAngle = 0; // Alpha

  // 1. Check Linear
  // Delta is roughly 0 or +/- 180
  if (Math.abs(delta) < epsilon || Math.abs(Math.abs(delta) - 180) < epsilon || Ex < ampEpsilon || Ey < ampEpsilon) {
    type = PolarizationType.LINEAR;
    handedness = Handedness.NONE;
    
    // Calculate Tilt Angle alpha
    // tan(alpha) = (Ey / Ex) * cos(delta) -- roughly
    // simpler: construct the vector at t=0 and see angle
    // If delta = 0, they are in phase. Angle = atan(Ey/Ex)
    // If delta = 180, out of phase. Angle = atan(-Ey/Ex)
    
    if (Math.abs(Math.abs(delta) - 180) < epsilon) {
       tiltAngle = radToDeg(Math.atan2(-Ey, Ex));
    } else {
       tiltAngle = radToDeg(Math.atan2(Ey, Ex));
    }

  } else {
    // 2. Check Circular
    // Equal amplitudes AND delta = +/- 90
    if (Math.abs(Ex - Ey) < ampEpsilon && Math.abs(Math.abs(delta) - 90) < epsilon) {
      type = PolarizationType.CIRCULAR;
    } else {
      type = PolarizationType.ELLIPTICAL;
    }

    // Determine Handedness (IEEE Standard)
    // For +z propagation:
    // delta = -90 (-pi/2) -> y lags x -> Right Handed (CW looking into source, CCW looking along z? 
    // Wait, IEEE: Thumb along +z. Fingers curl from X to Y.
    // If E rotates X -> Y, it's RH.
    // X is cos(wt), Y is cos(wt + delta).
    // If delta = -90, Y = sin(wt). vector (cos, sin). At t=0 (1,0). t=small (1, small). Rotates CCW (X to Y).
    // So delta = -90 is LH??
    
    // Let's stick to the prompt's solution convention which references IEEE.
    // Prompt Solution C: (jX - Y)e^jBz -> Ex leads Ey by 90 deg?
    // Ex ~ j ~ e^j90. Ey ~ -1 ~ e^j180.
    // Ey leads Ex by 90? Or Ex lags Ey? 
    // phi_x = 90, phi_y = 180. delta = 90.
    // Propagation: e^{+j beta z} -> Backward (-z) wave?
    // Prompt C says "Wave propagates left (+z?? No, standard is e^-jkz for +z, e^+jkz for -z usually, but prompt C says 'Propagates left' for e^+jBz.)
    // Wait, usually e^{j(wt - kz)} is +z. e^{j(wt + kz)} is -z.
    // Let's assume standard engineering phasor: E(z,t) = Re{ E_0 e^{j wt} }. 
    // Then e^{+j beta z} term implies dependence e^{j(wt + beta z)}. Constant phase: wt + beta z = C => z = - (w/beta)t. Moves in -z direction.
    // Solution says: "Wave propagates left" (usually means -z).
    // Okay, let's use the explicit PropagationDirection enum from the state.

    const isPlusZ = direction === PropagationDirection.PLUS_Z;
    
    // General Handedness Logic:
    // sin(delta) > 0 => 0 < delta < 180.
    // sin(delta) < 0 => -180 < delta < 0.
    
    // If +z propagation:
    // sin(delta) > 0 => Left Handed (LHP)
    // sin(delta) < 0 => Right Handed (RHP)
    
    // If -z propagation:
    // sin(delta) > 0 => Right Handed (RHP)
    // sin(delta) < 0 => Left Handed (LHP)

    const sinDelta = Math.sin(degToRad(delta));
    
    if (isPlusZ) {
       handedness = sinDelta > 0 ? Handedness.LEFT : Handedness.RIGHT;
    } else {
       // -z direction reverses the "thumb"
       handedness = sinDelta > 0 ? Handedness.RIGHT : Handedness.LEFT;
    }
    
    // Calculate tilt for elliptical
    // alpha = 0.5 * atan( (2 Ex Ey cos(delta)) / (Ex^2 - Ey^2) )
    const num = 2 * Ex * Ey * Math.cos(degToRad(delta));
    const den = (Ex * Ex) - (Ey * Ey);
    if (Math.abs(den) < 0.0001) {
        tiltAngle = 45; // or -45 depending on sign of num
        if (num < 0) tiltAngle = -45;
    } else {
        tiltAngle = 0.5 * radToDeg(Math.atan2(num, den));
    }
  }

  return { type, handedness, tiltAngle };
};