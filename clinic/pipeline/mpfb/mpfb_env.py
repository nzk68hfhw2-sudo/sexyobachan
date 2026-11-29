"""Bootstrap: run Blender-as-a-module (bpy) with the MPFB2 extension enabled, fully headless.

Usage (from another script, BEFORE importing bpy):

    import mpfb_env
    bpy, S = mpfb_env.boot()      # S = dict of MPFB services (HumanService, TargetService ...)

Environment:
    MPFB_WORK   work directory (holds venv/, dl/, blender_user/). Required.
"""
import os, sys, zipfile, glob, time

WORK = os.environ.get("MPFB_WORK")
if not WORK:
    raise SystemExit("set MPFB_WORK to the pipeline work directory (see README.md)")
USER_RES = os.path.join(WORK, "blender_user")
DL = os.path.join(WORK, "dl")
# Keep every Blender user file (config, extensions, MPFB user data) inside the work dir.
os.environ["BLENDER_USER_RESOURCES"] = USER_RES
os.makedirs(USER_RES, exist_ok=True)

MPFB_ZIP = os.path.join(DL, "mpfb2-latest.zip")
EXT_ID = "bl_ext.user_default.mpfb"


def boot(verbose=False):
    import bpy, addon_utils
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    prefs = bpy.context.preferences
    if EXT_ID not in prefs.addons:
        ext_dir = bpy.utils.user_resource('EXTENSIONS', path="user_default", create=True)
        target = os.path.join(ext_dir, "mpfb")
        if not os.path.isdir(target):
            # The nightly zip has the add-on in a top-level "mpfb/" folder == extension folder layout.
            with zipfile.ZipFile(MPFB_ZIP) as z:
                z.extractall(ext_dir, [n for n in z.namelist() if n.startswith("mpfb/")])
        # make Blender notice the freshly unpacked extension
        try:
            bpy.ops.extensions.repo_refresh_all()
        except Exception as e:  # noqa
            if verbose:
                print("repo_refresh_all:", e)
        addon_utils.modules_refresh()
        addon_utils.enable(EXT_ID, default_set=True, persistent=True)
    if EXT_ID not in prefs.addons:
        raise RuntimeError("MPFB extension could not be enabled")
    import importlib
    mod = importlib.import_module(EXT_ID)
    services = mod.MPFB_CONTEXTUAL_INFORMATION["SERVICES"]
    if verbose:
        print("MPFB", mod.VERSION, mod.BUILD_INFO, "enabled in %.1fs" % (time.time() - t0))
    return bpy, services


def install_asset_packs(services, verbose=True):
    """Unzip every asset pack zip in dl/ (except the add-on itself) into MPFB's user data dir.
    This is exactly what MPFB's "install asset pack" button does."""
    data_dir = services["LocationService"].get_user_data()
    os.makedirs(data_dir, exist_ok=True)
    marker_dir = os.path.join(data_dir, "_installed")
    os.makedirs(marker_dir, exist_ok=True)
    for zp in sorted(glob.glob(os.path.join(DL, "*.zip"))):
        name = os.path.basename(zp)
        if name.startswith("mpfb2"):
            continue
        marker = os.path.join(marker_dir, name + ".ok")
        if os.path.exists(marker):
            continue
        with zipfile.ZipFile(zp) as z:
            z.extractall(data_dir)
        open(marker, "w").write("ok")
        if verbose:
            print("installed asset pack", name)
    return data_dir


if __name__ == "__main__":
    bpy, S = boot(verbose=True)
    d = install_asset_packs(S)
    print("blender", bpy.app.version_string, "user data:", d)
    print("services:", sorted(S.keys()))
