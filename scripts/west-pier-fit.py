"""Sensitivity check for the 2F landing. Requires numpy and scipy.

Manual image observations on uncropped 800x450 frames of 121318.
Each frame records the two corners of the stone threshold, first two
horizontal joints on the left jamb, near left/right and far left feet of
the pier, and two joints on its near left edge. Unit is pixels.
World coordinates are metres right, up and forward from the left jamb.
The fit is conditional on the current jamb spacing and joint pitches.
No output is applied automatically to the camera or the model.
"""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

OBSERVATIONS = {
    179: [(260,343),(655,351),(255,235),(249,110),(570,240),(631,241),(539,213),(576,166),(586,81)],
    180: [(221,380),(662,380),(212,261),(204,116),(552,250),(622,250),(520,220),(561,172),(568,83)],
    181: [(164,442),(656,422),(149,310),(134,146),(528,271),(595,267),(488,240),(533,190),(538,96)],
}


def residual(params, focal):
    x, z, width, depth = params[:4]
    world = np.array([
        [0,0,0], [1.62,0,0], [0,.58,0], [0,1.16,0],
        [x,0,z], [x+width,0,z], [x,0,z+depth], [x,.6,z], [x,1.2,z],
    ])
    # Soft priors keep noisy corner picks from unconstrained size drift.
    errors = [(width-.61)*45, (depth-.9)*40]
    for pose, pixels in zip(params[4:].reshape(-1, 6), OBSERVATIONS.values()):
        rotation = Rotation.from_euler("yxz", pose[3:]).as_matrix()
        camera = (world-pose[:3]) @ rotation.T
        projected = camera[:, :2]/camera[:, 2:] * [focal, -focal] + [400,225]
        errors.extend((projected-pixels).flatten())
        errors.extend([(pose[1]-1.6)*90, pose[5]*60])
    return np.array(errors)


if __name__ == "__main__":
    initial = [1.345,1.74,.61,.9] + [.7,1.6,-2,0,.43,0]*len(OBSERVATIONS)
    print("source_focal_px  gap_m  depth_offset_m  width_m  depth_m  image_rms_px")
    for f in [425,500,575,650]:
        fit = least_squares(residual, initial, args=(f,))
        if not fit.success:
            raise RuntimeError(fit.message)
        pixels = fit.fun[2:].reshape(-1,20)[:, :18]
        print(f, *fit.x[:4].round(3), round(np.sqrt(np.mean(pixels**2)), 2))
