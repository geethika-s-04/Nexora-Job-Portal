from django.db import models
from django.contrib.auth.models import User

# Create your models here.
class Job(models.Model):
    JOB_TYPES = [
        ('Full Time', 'Full Time'),
        ('Part Time', 'Part Time'),
        ('Internship', 'Internship'),
        ('Remote', 'Remote'),
    ]

    CATEGORIES = [
        ('Development', 'Development'),
        ('Design', 'Design'),
        ('Data Analytics', 'Data Analytics'),
        ('Marketing', 'Marketing'),
        ('Management', 'Management'),
    ]

    title=models.CharField(max_length=100)
    company=models.CharField(max_length=100)
    location=models.CharField(max_length=100)
    category=models.CharField(max_length=100,choices=CATEGORIES)
    job_type=models.CharField(max_length=100,choices=JOB_TYPES)
    salary=models.CharField(max_length=100)
    description=models.TextField()
    posted_on=models.DateTimeField(auto_now_add=True)
    is_active=models.BooleanField(default=True)

    def __str__(self):
        return self.title


class Application(models.Model):

    STATUS_CHOICES = [('Pending', 'Pending'),('Shortlisted', 'Shortlisted'),('Rejected', 'Rejected'),('Accepted', 'Accepted'),]

    job = models.ForeignKey(Job, on_delete=models.CASCADE)
    applicant_name = models.CharField(max_length=100)
    email = models.EmailField()
    applied_on = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20,choices=STATUS_CHOICES,default='Pending')

    def __str__(self):
        return f"{self.applicant_name} - {self.job.title}"


class CandidateProfile(models.Model):
    user = models.OneToOneField(User,on_delete=models.CASCADE,related_name='candidate_profile')
    phone = models.CharField(max_length=15)

    def __str__(self):
        return self.user.username
