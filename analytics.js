// Anonymous counting for every page of this site, with PostHog.
// Load it with a plain <script src="/analytics.js"></script> in <head>, before any page script.
//
// - Empty key: nothing is sent. With ?debug, events show in the console instead.
// - The project key is public by design: it can send events to the project, not read them.
// - No cookie and nothing kept in the browser: each visit counts on its own.
// - Visit any page with ?nocount once and this browser is never counted again (?nocount=off undoes it).
//   Use it on your own phone and laptop, so your visits don't mix with visitors'.
;(function () {
  var KEY = 'phc_nPPcfbq34gxZgi92TvBK2jFz87QfdFtWSWiq762YRBsg'
  var HOST = 'https://us.i.posthog.com'

  var q = new URLSearchParams(location.search)
  var debug = q.has('debug')
  try {
    if (q.get('nocount') === 'off') localStorage.removeItem('nocount')
    else if (q.has('nocount')) localStorage.setItem('nocount', '1')
  } catch (e) {}
  var off = false
  try { off = localStorage.getItem('nocount') === '1' } catch (e) {}
  var on = !!KEY && !off && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)

  if (on) {
    /* PostHog's own loader (MIT), unchanged. */
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(KEY, {
      api_host: HOST,
      persistence: 'memory',          // no cookie, nothing kept in the browser
      autocapture: false,             // only page views, page leaves and the events pages send
      capture_pageview: false,        // sent below, once the page has said what it shows (e.g. which opening)
      capture_pageleave: true,
      disable_session_recording: true,
      disable_surveys: true,
      person_profiles: 'identified_only',
    })
  }

  /** What pages call: site.track('event', { ... }) and site.register({ ... }). Never personal data. */
  window.site = {
    counting: on,
    track: function (event, props) {
      if (debug) console.log('[track]', event, props || {})
      if (on) window.posthog.capture(event, props || {})
    },
    register: function (props) {
      if (debug) console.log('[register]', props)
      if (on) window.posthog.register(props)
    },
  }
  // Page scripts (deferred modules) run before DOMContentLoaded, so their register() lands first.
  document.addEventListener('DOMContentLoaded', function () { window.site.track('$pageview') })
  if (debug) console.log('[analytics]', on ? 'counting' : 'not counting', { key: !!KEY, nocount: off })
})()
