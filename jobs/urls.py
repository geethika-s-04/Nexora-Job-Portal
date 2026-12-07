from django.urls import path
from . import views

urlpatterns=[
    path('',views.home,name="home"),
    path('jobs/',views.job_list,name="job_list"),
    path('jobs/<int:pk>/', views.job_detail, name='job_detail'),
    path('register/', views.register, name='register'),
    path('login/', views.user_login, name='user_login'),
    path('logout/', views.user_logout, name='user_logout'),
    path('dashboard/', views.candidate_dashboard, name='candidate_dashboard'),
    path('edit-profile/', views.edit_profile, name='edit_profile'),
    path('recruiter-dashboard/',views.recruiter_dashboard,name='recruiter_dashboard'),
    path( 'update-application/<int:pk>/',views.update_application_status,name='update_application_status'),
    path('add-job/', views.add_job, name='add_job'),
    path('edit-job/<int:pk>/', views.edit_job, name='edit_job'),
    path('delete-job/<int:pk>/', views.delete_job, name='delete_job'),
]