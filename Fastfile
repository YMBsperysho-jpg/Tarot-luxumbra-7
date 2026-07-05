default_platform(:android)

platform :android do
  desc "Envía una nueva build de depuración a Firebase App Distribution o local"
  lane :distribute_internal do
    gradle(task: "assemble", build_type: "Debug")
  end

  desc "Publica una nueva build directamente en Google Play Store (Beta)"
  lane :publish_google_play do
    gradle(task: "bundle", build_type: "Release")
    upload_to_play_store(
      track: 'beta',
      aab: 'android/app/build/outputs/bundle/release/app-release.aab'
    )
  end
end

platform :ios do
  desc "Publica una nueva build en Apple TestFlight"
  lane :publish_testflight do
    increment_build_number
    build_app(workspace: "ios/App/App.xcworkspace", scheme: "App")
    upload_to_testflight
  end
end