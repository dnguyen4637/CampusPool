from django.urls import path, re_path

from . import views

urlpatterns = [
    path("session", views.session),
    path("login", views.login),
    path("signup", views.signup),
    path("logout", views.logout),
    path("me", views.update_me),
    path("me/groups", views.my_groups),
    path("apartments", views.apartment_list),
    path("apartments/<int:apartment_id>", views.apartment_detail),
    path("groups/<int:group_id>", views.group_detail),
    path("groups/<int:group_id>/membership", views.membership),
    path("groups/<int:group_id>/members/<int:student_id>", views.remove_member),
    re_path(r"^.*$", views.not_found),
]
