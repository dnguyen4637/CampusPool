from django.conf import settings
from django.http import HttpResponse
from django.urls import include, path, re_path


def react_app(request):
    """Serve the React app for every non-API path so its routes work on refresh."""
    index = settings.FRONTEND_DIST / "index.html"
    if not index.exists():
        return HttpResponse(
            "The React app isn't built. Run `npm run build` in frontend/, or use "
            "`npm run dev` and open http://localhost:5173.",
            status=503,
            content_type="text/plain",
        )
    return HttpResponse(index.read_bytes(), content_type="text/html")


urlpatterns = [
    path("api/", include("api.urls")),
    re_path(r"^.*$", react_app),
]
