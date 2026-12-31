// Associate this CloudFront Function with the viewer request event.
function handler(event) {
  var request = event.request
  var pages = ['/', '/dashboard', '/feed', '/react', '/angular', '/elements']
  if (pages.indexOf(request.uri) !== -1) request.uri = '/index.html'
  return request
}
