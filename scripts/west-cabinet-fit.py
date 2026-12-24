"""Joint projection check of the east face of the pier and cabinet front.

Manual observations from 140600, frames 233, 235, 236, 238 and 239 at
800 x 450. On each face, left/right foot then left/right top reference.
Pier reference is the second joint. The cabinet reference is the cap.
All camera poses are nuisance parameters for the source images only.
"""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

OBSERVATIONS = [
[[134,238],[212,241],[137,149],[215,153],[240,219],[398,228],[243,101],[405,110]],
[[122,250],[209,254],[125,154],[211,158],[243,226],[415,235],[247,99],[425,109]],
[[125,257],[218,262],[128,155],[218,159],[251,229],[433,241],[259,98],[444,107]],
[[157,275],[259,279],[161,165],[269,170],[296,242],[497,253],[304,96],[512,106]],
[[99,277],[213,285],[105,155],[221,161],[257,246],[462,261],[265,90],[482,106]]]


def residual(params, focal, height):
    # Horizontal coordinate increases northward, depth increases westward.
    lateral, depth = params[:2]
    half = height * 2 / 3
    left, right = lateral-half, lateral+half
    world = np.array([
        [-.45,0,0], [.45,0,0], [-.45,1.2,0], [.45,1.2,0],
        [left,0,depth], [right,0,depth], [left,height,depth], [right,height,depth],
    ])
    errors = []
    for pose, pixels in zip(params[2:].reshape(-1, 6), OBSERVATIONS):
        rotation = Rotation.from_euler("yxz", pose[3:]).as_matrix()
        camera = (world-pose[:3]) @ rotation.T
        projected = camera[:, :2]/camera[:, 2:] * [focal, -focal] + [400,225]
        errors.extend((projected-pixels).flatten())
        # Weak constraints on eye height, roll and yaw.
        errors.extend([(pose[1]-1.6)*65, pose[5]*45, pose[3]*20])
    return np.array(errors)


if __name__ == "__main__":
    start = [1.03,3.73] + [1.3,1.6,-5,0,-.25,0]*len(OBSERVATIONS)
    print("height_m source_focal_px north_m west_m image_rms_px")
    for height in [1.70,1.89,2.05]:
        for focal in [425,500,575,650]:
            fit = least_squares(residual, start, args=(focal, height))
            if not fit.success:
                raise RuntimeError(fit.message)
            pixels = fit.fun.reshape(-1,19)[:, :16]
            print(height, focal, *fit.x[:2].round(3), round(np.sqrt(np.mean(pixels**2)), 2))
