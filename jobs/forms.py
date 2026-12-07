from django import forms
from .models import Application
from django.contrib.auth.models import User
from .models import CandidateProfile
from .models import Job

class ApplicationForm(forms.ModelForm):
    class Meta:
        model=Application
        fields=['applicant_name','email']
        widgets={'applicant_name':forms.TextInput(attrs={'class':'form-control','placeholder':'Enter your full name'}),
                 'email':forms.EmailInput(attrs={'class':'form-control','placeholder':'Enter your email'})}

class RegisterForm(forms.ModelForm):
    phone = forms.CharField(max_length=15,widget=forms.TextInput(attrs={'class': 'form-control','placeholder': 'Enter your phone number'}))
    password = forms.CharField(widget=forms.PasswordInput(attrs={'class': 'form-control','placeholder': 'Create a password'}))
    confirm_password = forms.CharField(widget=forms.PasswordInput(attrs={'class': 'form-control','placeholder': 'Confirm your password'}))

    class Meta:
        model = User
        fields = ['first_name', 'email']
        widgets = {'first_name': forms.TextInput(attrs={'class': 'form-control','placeholder': 'Enter your full name'}),
            'email': forms.EmailInput(attrs={'class': 'form-control','placeholder': 'Enter your email address'}),}

    def clean_email(self):
        email = self.cleaned_data['email'].strip().lower()

        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError('This email is already registered.')

        return email

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get('password')
        confirm_password = cleaned_data.get('confirm_password')

        if password and confirm_password and password != confirm_password:
            self.add_error('confirm_password', 'Passwords do not match.')

        return cleaned_data

    
class ProfileUpdateForm(forms.ModelForm):
    class Meta:
        def clean_email(self):
            email = self.cleaned_data['email'].strip().lower()

            if User.objects.filter(email__iexact=email).exclude(pk=self.instance.pk).exists():
                raise forms.ValidationError('This email is already registered.')

            return email
        model = User
        fields = ['first_name', 'email']
        widgets = {'first_name': forms.TextInput(attrs={'class': 'form-control','placeholder': 'Enter your full name'}),
            'email': forms.EmailInput(attrs={'class': 'form-control','placeholder': 'Enter your email address'}),}


class PhoneUpdateForm(forms.ModelForm):
    class Meta:
        model = CandidateProfile
        fields = ['phone']
        widgets = {'phone': forms.TextInput(attrs={'class': 'form-control','placeholder': 'Enter your phone number'}),}

class JobForm(forms.ModelForm):
    class Meta:
        model = Job
        fields = ['title','company','location','category','job_type','salary','description','is_active']




