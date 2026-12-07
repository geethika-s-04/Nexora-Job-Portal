from django.shortcuts import render, get_object_or_404,redirect
from .models import Job
from .models import Application
from .forms import ApplicationForm,RegisterForm,ProfileUpdateForm,PhoneUpdateForm,JobForm
from django.contrib import messages
from .models import CandidateProfile
from django.contrib.auth import login
from django.contrib.auth import authenticate
from django.contrib.auth import logout
from django.contrib.auth.decorators import login_required,user_passes_test
from django.contrib.auth.models import User

def home(request):
    jobs = Job.objects.filter(is_active=True).order_by('-posted_on')
    return render(request, 'jobs/index.html', {'jobs': jobs})


def job_list(request):
    jobs = Job.objects.filter(is_active=True).order_by('-posted_on')
    return render(request, 'jobs/jobs.html', {'jobs': jobs})


def job_detail(request, pk):
    job = get_object_or_404(Job, pk=pk, is_active=True)

    if request.method == 'POST':
        form = ApplicationForm(request.POST)

        if form.is_valid():
            email = form.cleaned_data['email']
            already_applied = Application.objects.filter(job=job,email=email).exists()

            if already_applied:
                messages.error(request,'You have already submitted an application for this job!')
            else:
                application = form.save(commit=False)
                application.job = job
                application.save()

                messages.success(request,'Your application has been submitted successfully!')

                return redirect('job_detail', pk=job.pk)

    else:
        form = ApplicationForm()

    return render(request, 'jobs/job_detail.html', {'job': job,'form': form})

def register(request):
    if request.method == 'POST':
        form = RegisterForm(request.POST)

        if form.is_valid():
            user = form.save(commit=False)
            user.username = user.email
            user.set_password(form.cleaned_data['password'])
            user.save()

            CandidateProfile.objects.create(user=user,phone=form.cleaned_data['phone'])
            messages.success(request,'Your Nexora account has been created successfully!')

            return redirect('user_login')

    else:
        form = RegisterForm()

    return render(request, 'jobs/register.html', {'form': form})


def user_login(request):
    if request.method == 'POST':
        email = request.POST.get('email', '').strip()
        password = request.POST.get('password')

        try:
            user_obj = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            user_obj = None

        user = None

        if user_obj:
            user = authenticate(request,username=user_obj.username,password=password)

        if user is not None:
            login(request, user)
            messages.success(request, 'Welcome back to Nexora!')

            if user.is_staff:
                return redirect('recruiter_dashboard')

            return redirect('home')

        else:
            messages.error(request, 'Invalid email or password.')

    return render(request, 'jobs/login.html')


def user_logout(request):
    if request.method == 'POST':
        logout(request)
        messages.success(request, 'You have logged out successfully!')

    return redirect('home')

def candidate_dashboard(request):
    if not request.user.is_authenticated:
        return redirect('user_login')

    profile = CandidateProfile.objects.get(user=request.user)
    applications = Application.objects.filter(email=request.user.email).select_related('job').order_by('-id')

    return render(request, 'jobs/dashboard.html', {'profile': profile,'applications': applications})


def edit_profile(request):
    if not request.user.is_authenticated:
        return redirect('user_login')

    profile = CandidateProfile.objects.get(user=request.user)

    if request.method == 'POST':
        user_form = ProfileUpdateForm(request.POST,instance=request.user)
        phone_form = PhoneUpdateForm(request.POST,instance=profile)

        if user_form.is_valid() and phone_form.is_valid():
            user = user_form.save(commit=False)
            user.username = user.email
            user.save()
            phone_form.save()

            messages.success(request,'Your profile has been updated successfully!')

            return redirect('candidate_dashboard')

            

    else:
        user_form = ProfileUpdateForm(instance=request.user)
        phone_form = PhoneUpdateForm(instance=profile)

    return render(request, 'jobs/edit_profile.html', {'user_form': user_form,'phone_form': phone_form})



@login_required
@user_passes_test(lambda user: user.is_staff)
def recruiter_dashboard(request):
    applications = Application.objects.select_related('job').order_by('-applied_on')
    jobs = Job.objects.all().order_by('-posted_on')

    # Job statistics
    total_jobs = Job.objects.count()
    active_jobs = Job.objects.filter(is_active=True).count()
    inactive_jobs = Job.objects.filter(is_active=False).count()

    # Application statistics
    total_applications = Application.objects.count()
    pending_applications = Application.objects.filter(status='Pending').count()
    shortlisted_applications = Application.objects.filter(status='Shortlisted').count()
    rejected_applications = Application.objects.filter(status='Rejected').count()
    accepted_applications = Application.objects.filter(status='Accepted').count()

    context = {'applications': applications,'jobs': jobs,'total_jobs': total_jobs,'active_jobs': active_jobs,'inactive_jobs': inactive_jobs,
        'total_applications': total_applications,'pending_applications': pending_applications,'shortlisted_applications': shortlisted_applications,
        'rejected_applications': rejected_applications,'accepted_applications': accepted_applications,}

    return render(request, 'jobs/recruiter_dashboard.html', context)

@login_required
@user_passes_test(lambda user: user.is_staff)
def update_application_status(request, pk):

    if request.method == 'POST':
        application = get_object_or_404(Application, pk=pk)
        new_status = request.POST.get('status')
        valid_statuses = [choice[0] for choice in Application.STATUS_CHOICES]

        if new_status in valid_statuses:
            application.status = new_status
            application.save()

            messages.success(request,'Application status updated successfully!')
        else:
            messages.error(request, 'Invalid application status.')

    return redirect('recruiter_dashboard')

@login_required
@user_passes_test(lambda user: user.is_staff)
def add_job(request):
    if request.method == 'POST':
        form = JobForm(request.POST)

        if form.is_valid():
            form.save()
            messages.success(request, 'Job posted successfully!')
            return redirect('recruiter_dashboard')

    else:
        form = JobForm()

    return render(request, 'jobs/add_job.html', {'form': form})


@login_required
@user_passes_test(lambda user: user.is_staff)
def edit_job(request, pk):
    job = get_object_or_404(Job, pk=pk)

    if request.method == 'POST':
        form = JobForm(request.POST, instance=job)

        if form.is_valid():
            form.save()
            messages.success(request, 'Job updated successfully!')
            return redirect('recruiter_dashboard')

    else:
        form = JobForm(instance=job)

    return render(request, 'jobs/edit_job.html', {'form': form,'job': job})

@login_required
@user_passes_test(lambda user: user.is_staff)
def delete_job(request, pk):
    if request.method == 'POST':
        job = get_object_or_404(Job, pk=pk)
        job.delete()
        messages.success(request, 'Job deleted successfully!')

    return redirect('recruiter_dashboard')

