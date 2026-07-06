# 🚀 Deployment Guide - NutriBot

Complete deployment instructions for various platforms.

## 📋 Pre-Deployment Checklist

- [ ] IBM Cloud API Key obtained
- [ ] Watsonx.ai Project ID configured
- [ ] All dependencies tested locally
- [ ] Environment variables configured
- [ ] Application tested locally
- [ ] Security best practices reviewed

## 🔧 Environment Setup

### Required Environment Variables

```env
IBM_CLOUD_API_KEY=your_api_key_here
IBM_WATSONX_PROJECT_ID=your_project_id_here
IBM_WATSONX_URL=https://us-south.ml.cloud.ibm.com
```

## 🌐 Deployment Options

---

## 1️⃣ IBM Cloud (Recommended)

### Prerequisites
- IBM Cloud account
- IBM Cloud CLI installed

### Steps

1. **Install IBM Cloud CLI**
```bash
# Windows (PowerShell)
iex (New-Object Net.WebClient).DownloadString('https://clis.cloud.ibm.com/install/powershell')

# macOS
curl -fsSL https://clis.cloud.ibm.com/install/osx | sh

# Linux
curl -fsSL https://clis.cloud.ibm.com/install/linux | sh
```

2. **Login to IBM Cloud**
```bash
ibmcloud login
ibmcloud target --cf
```

3. **Create manifest.yml**
```yaml
applications:
- name: nutribot-app
  memory: 512M
  instances: 1
  buildpack: python_buildpack
  command: python app.py
  random-route: true
  env:
    FLASK_ENV: production
```

4. **Deploy**
```bash
ibmcloud cf push
```

5. **Set Environment Variables**
```bash
ibmcloud cf set-env nutribot-app IBM_CLOUD_API_KEY "your_api_key"
ibmcloud cf set-env nutribot-app IBM_WATSONX_PROJECT_ID "your_project_id"
ibmcloud cf restage nutribot-app
```

6. **Access Your App**
```bash
ibmcloud cf apps
# Note the URL and open in browser
```

---

## 2️⃣ Heroku

### Prerequisites
- Heroku account
- Heroku CLI installed

### Steps

1. **Install Heroku CLI**
```bash
# Windows
# Download from: https://devcenter.heroku.com/articles/heroku-cli

# macOS
brew tap heroku/brew && brew install heroku

# Linux
curl https://cli-assets.heroku.com/install.sh | sh
```

2. **Login to Heroku**
```bash
heroku login
```

3. **Create Procfile**
```bash
echo "web: python app.py" > Procfile
```

4. **Initialize Git (if not already)**
```bash
git init
git add .
git commit -m "Initial commit"
```

5. **Create Heroku App**
```bash
heroku create nutribot-app-unique-name
```

6. **Set Environment Variables**
```bash
heroku config:set IBM_CLOUD_API_KEY="your_api_key"
heroku config:set IBM_WATSONX_PROJECT_ID="your_project_id"
heroku config:set IBM_WATSONX_URL="https://us-south.ml.cloud.ibm.com"
```

7. **Deploy**
```bash
git push heroku main
```

8. **Open App**
```bash
heroku open
```

9. **View Logs**
```bash
heroku logs --tail
```

---

## 3️⃣ Docker

### Prerequisites
- Docker installed
- Docker Hub account (optional)

### Steps

1. **Create Dockerfile**
```dockerfile
FROM python:3.9-slim

WORKDIR /app

# Copy requirements first for better caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application files
COPY . .

# Expose port
EXPOSE 5000

# Set environment variables (override with docker run)
ENV FLASK_ENV=production

# Run application
CMD ["python", "app.py"]
```

2. **Create .dockerignore**
```
__pycache__
*.pyc
*.pyo
*.pyd
.Python
env/
venv/
.env
.git
.gitignore
*.md
```

3. **Build Image**
```bash
docker build -t nutribot:latest .
```

4. **Run Container**
```bash
docker run -d \
  -p 5000:5000 \
  -e IBM_CLOUD_API_KEY="your_api_key" \
  -e IBM_WATSONX_PROJECT_ID="your_project_id" \
  -e IBM_WATSONX_URL="https://us-south.ml.cloud.ibm.com" \
  --name nutribot-container \
  nutribot:latest
```

5. **Using docker-compose.yml**
```yaml
version: '3.8'

services:
  nutribot:
    build: .
    ports:
      - "5000:5000"
    environment:
      - IBM_CLOUD_API_KEY=${IBM_CLOUD_API_KEY}
      - IBM_WATSONX_PROJECT_ID=${IBM_WATSONX_PROJECT_ID}
      - IBM_WATSONX_URL=${IBM_WATSONX_URL}
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

6. **Push to Docker Hub (Optional)**
```bash
docker tag nutribot:latest yourusername/nutribot:latest
docker push yourusername/nutribot:latest
```

---

## 4️⃣ AWS (Elastic Beanstalk)

### Prerequisites
- AWS account
- AWS CLI installed
- EB CLI installed

### Steps

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize EB**
```bash
eb init -p python-3.9 nutribot-app
```

3. **Create .ebextensions/python.config**
```yaml
option_settings:
  aws:elasticbeanstalk:container:python:
    WSGIPath: app:app
  aws:elasticbeanstalk:application:environment:
    PYTHONPATH: "/var/app/current:$PYTHONPATH"
```

4. **Create Environment**
```bash
eb create nutribot-env
```

5. **Set Environment Variables**
```bash
eb setenv IBM_CLOUD_API_KEY="your_api_key" \
         IBM_WATSONX_PROJECT_ID="your_project_id" \
         IBM_WATSONX_URL="https://us-south.ml.cloud.ibm.com"
```

6. **Deploy**
```bash
eb deploy
```

7. **Open App**
```bash
eb open
```

---

## 5️⃣ Azure (App Service)

### Prerequisites
- Azure account
- Azure CLI installed

### Steps

1. **Install Azure CLI**
```bash
# Windows
# Download from: https://aka.ms/installazurecliwindows

# macOS
brew update && brew install azure-cli

# Linux
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash
```

2. **Login to Azure**
```bash
az login
```

3. **Create Resource Group**
```bash
az group create --name nutribot-rg --location eastus
```

4. **Create App Service Plan**
```bash
az appservice plan create \
  --name nutribot-plan \
  --resource-group nutribot-rg \
  --sku B1 \
  --is-linux
```

5. **Create Web App**
```bash
az webapp create \
  --resource-group nutribot-rg \
  --plan nutribot-plan \
  --name nutribot-app-unique \
  --runtime "PYTHON|3.9"
```

6. **Configure Environment Variables**
```bash
az webapp config appsettings set \
  --resource-group nutribot-rg \
  --name nutribot-app-unique \
  --settings \
    IBM_CLOUD_API_KEY="your_api_key" \
    IBM_WATSONX_PROJECT_ID="your_project_id" \
    IBM_WATSONX_URL="https://us-south.ml.cloud.ibm.com"
```

7. **Deploy from Git**
```bash
az webapp deployment source config-local-git \
  --name nutribot-app-unique \
  --resource-group nutribot-rg

# Get deployment URL
az webapp deployment list-publishing-credentials \
  --name nutribot-app-unique \
  --resource-group nutribot-rg \
  --query scmUri \
  --output tsv

# Add remote and push
git remote add azure <deployment-url>
git push azure main
```

---

## 6️⃣ Google Cloud Platform (App Engine)

### Prerequisites
- GCP account
- gcloud CLI installed

### Steps

1. **Install gcloud CLI**
```bash
# Follow instructions at: https://cloud.google.com/sdk/docs/install
```

2. **Login to GCP**
```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
```

3. **Create app.yaml**
```yaml
runtime: python39

env_variables:
  IBM_CLOUD_API_KEY: "your_api_key"
  IBM_WATSONX_PROJECT_ID: "your_project_id"
  IBM_WATSONX_URL: "https://us-south.ml.cloud.ibm.com"

handlers:
- url: /static
  static_dir: static

- url: /.*
  script: auto
```

4. **Deploy**
```bash
gcloud app deploy
```

5. **Open App**
```bash
gcloud app browse
```

---

## 7️⃣ DigitalOcean (App Platform)

### Prerequisites
- DigitalOcean account

### Steps

1. **Via Web Interface**
   - Go to DigitalOcean App Platform
   - Connect your GitHub repository
   - Select Python as runtime
   - Add environment variables
   - Deploy

2. **Via doctl CLI**
```bash
# Install doctl
# Follow: https://docs.digitalocean.com/reference/doctl/how-to/install/

# Create app spec
doctl apps create --spec app-spec.yaml
```

**app-spec.yaml:**
```yaml
name: nutribot
services:
- name: web
  github:
    repo: your-username/nutribot
    branch: main
  run_command: python app.py
  environment_slug: python
  envs:
  - key: IBM_CLOUD_API_KEY
    value: your_api_key
  - key: IBM_WATSONX_PROJECT_ID
    value: your_project_id
  http_port: 5000
```

---

## 🔒 Production Security Checklist

- [ ] Use HTTPS/SSL certificates
- [ ] Enable CORS properly
- [ ] Implement rate limiting
- [ ] Add authentication if needed
- [ ] Use secrets management (not plain text env vars)
- [ ] Enable logging and monitoring
- [ ] Set up error tracking (e.g., Sentry)
- [ ] Configure firewall rules
- [ ] Regular security updates
- [ ] Backup strategy in place

---

## 📊 Monitoring & Logging

### Application Monitoring

1. **Add Health Check Endpoint** (Already included)
```python
@app.route('/health')
def health_check():
    return jsonify({'status': 'running'})
```

2. **Set Up Monitoring**
- IBM Cloud: Use IBM Cloud Monitoring
- Heroku: Use Heroku Metrics or New Relic
- AWS: Use CloudWatch
- Azure: Use Application Insights
- GCP: Use Cloud Monitoring

### Logging

Add structured logging:
```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

---

## 🐛 Troubleshooting

### Common Issues

1. **Port Binding Error**
   - Ensure app.py uses `port = int(os.environ.get('PORT', 5000))`
   - Update: `app.run(host='0.0.0.0', port=port)`

2. **Environment Variables Not Loading**
   - Check platform-specific env var syntax
   - Verify .env file is not in .gitignore for local testing
   - Use platform's config/settings panel

3. **Dependencies Not Installing**
   - Ensure requirements.txt is up to date
   - Check Python version compatibility
   - Use `pip freeze > requirements.txt`

4. **IBM Watsonx Connection Issues**
   - Verify API key is correct
   - Check project ID
   - Ensure network allows outbound HTTPS

---

## 📈 Scaling Considerations

### Horizontal Scaling
- Use load balancers
- Deploy multiple instances
- Consider serverless options

### Vertical Scaling
- Increase memory/CPU allocation
- Optimize code performance
- Use caching (Redis, Memcached)

### Database (Future Enhancement)
- Add PostgreSQL/MongoDB for user data
- Implement session management
- Store conversation history

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Set up Python
      uses: actions/setup-python@v2
      with:
        python-version: 3.9
    
    - name: Install dependencies
      run: pip install -r requirements.txt
    
    - name: Run tests
      run: python -m pytest
    
    - name: Deploy to Heroku
      uses: akhileshns/heroku-deploy@v3.12.12
      with:
        heroku_api_key: ${{secrets.HEROKU_API_KEY}}
        heroku_app_name: "nutribot-app"
        heroku_email: "your-email@example.com"
```

---

## 📞 Support

For deployment issues:
- Check platform-specific documentation
- Review application logs
- Test locally first
- Verify all environment variables

---

**Happy Deploying! 🚀**