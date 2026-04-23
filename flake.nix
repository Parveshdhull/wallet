{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.05";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs =
    {
      self,
      nixpkgs,
      flake-utils,
    }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = import nixpkgs {
          inherit system;
          config = {
            android_sdk.accept_license = true;
            allowUnfree = true;
          };
        };

        androidComposition = pkgs.androidenv.composeAndroidPackages {
          buildToolsVersions = [
            "35.0.0"
            "36.0.0"
          ];
          platformVersions = [
            "34"
            "35"
            "36"
          ];
          abiVersions = [
            "x86_64"
            "arm64-v8a"
          ];
          includeEmulator = true;
          includeSystemImages = true;
          systemImageTypes = [ "google_apis_playstore" ];
          includeNDK = true;
          ndkVersions = [
            "27.1.12297006"
            "27.0.12077973"
          ];
          cmakeVersions = [ "3.22.1" ];
        };

        androidSdk = androidComposition.androidsdk;
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            androidSdk
            nodejs_22
            corepack
            jdk17
            watchman
          ];

          ANDROID_HOME = "${androidSdk}/libexec/android-sdk";
          ANDROID_SDK_ROOT = "${androidSdk}/libexec/android-sdk";
          ANDROID_NDK_HOME = "${androidSdk}/libexec/android-sdk/ndk/27.1.12297006";
          JAVA_HOME = pkgs.jdk17.home;

          GRADLE_OPTS = "-Dorg.gradle.project.android.aapt2FromMavenOverride=${androidSdk}/libexec/android-sdk/build-tools/36.0.0/aapt2 -Dcom.android.build.gradle.overrideVersionCheck=true -Dandroid.builder.sdk.download=false";

          # Emulator Acceleration & Graphics
          LD_LIBRARY_PATH =
            with pkgs;
            lib.makeLibraryPath [
              libglvnd
              libGL
              vulkan-loader
            ];
          QT_X11_NO_MITSHM = "1"; # Prevents common emulator display glitches

          shellHook = ''
            export ANDROID_AVD_HOME="$HOME/.config/.android/avd"
            export PATH="$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"
            echo "Android 16 Dev Env Loaded."
            echo "Create avd - avdmanager create avd --force --name phone --package 'system-images;android-36;google_apis_playstore;x86_64'"
            echo Launch - emulator -avd phone
          '';
        };
      }
    );
}
