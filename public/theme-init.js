;(function () {
  try {
    var stored = window.localStorage.getItem('portfolio-material-theme')
    if (stored === 'light') {
      document.documentElement.classList.remove('dark')
    } else {
      document.documentElement.classList.add('dark')
    }
  } catch (err) {
    document.documentElement.classList.add('dark')
  }
})()
