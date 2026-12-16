Pod::Spec.new do |s|
  s.name           = 'KineticGarmin'
  s.version        = '1.0.0'
  s.summary        = 'Garmin Connect IQ link between KineticCoach and its watch app'
  s.description    = 'Sends the workout state to the KineticCoach Garmin watch app and receives its button presses and heart rate.'
  s.author         = 'KineticCoach'
  s.homepage       = 'https://github.com/PHHristov/KineticCoach'
  s.license        = { :type => 'UNLICENSED' }
  s.platforms      = { :ios => '15.1' }
  s.source         = { :git => '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files   = '*.swift'
  s.swift_version  = '5.9'

  # Garmin's Connect IQ Mobile SDK isn't in CocoaPods, so it's downloaded next to this file by
  # app/scripts/fetch-garmin-sdk.sh. Without it the app still builds; the watch link just reports
  # "not available".
  if File.exist?(File.join(__dir__, 'Frameworks', 'ConnectIQ.xcframework'))
    s.vendored_frameworks = 'Frameworks/ConnectIQ.xcframework'
    # The SDK is Objective-C and needs its categories linked in.
    s.user_target_xcconfig = { 'OTHER_LDFLAGS' => '$(inherited) -ObjC' }
  end
end
