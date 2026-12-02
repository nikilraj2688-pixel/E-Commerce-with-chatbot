# Deploying ShopMate Assistant to AWS

> **Important:** Sessions and shopping carts are stored in-memory (`Map` with 1-hour TTL). You **must** run a **single instance** (`min=1`, `max=1`) so user sessions stay consistent.

---

## Option A (Recommended): AWS App Runner from Amazon ECR

### 1. Create an ECR Repository
Replace `<REGION>` (e.g. `us-east-1`):
```bash
aws ecr create-repository --repository-name shopmate-assistant --region <REGION>
```

### 2. Build, Tag, and Push the Docker Image
On Windows PowerShell, you can run:
```powershell
.\deploy.ps1 -AccountId <ACCOUNT_ID> -Region <REGION>
```
Or manually:
```bash
aws ecr get-login-password --region <REGION> | docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com
docker build -t shopmate-assistant:latest .
docker tag shopmate-assistant:latest <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/shopmate-assistant:latest
docker push <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/shopmate-assistant:latest
```

### 3. Create the App Runner Service
1. Open **AWS Console → App Runner → Create service**.
2. **Source:** Container registry → **Amazon ECR** → browse and select `shopmate-assistant:latest`.
3. **Deployment trigger:** Manual (or Automatic if you want redeploys on ECR push).
4. **Service settings:**
   - **Port:** `8080`
   - **CPU & Memory:** `0.25 vCPU` / `0.5 GB` (or `0.5 vCPU` / `1 GB`)
   - **Auto scaling:** Create custom configuration with **Min size = 1**, **Max size = 1**.
   - **Health check:** HTTP, Path = `/api/health`.
5. Click **Create & deploy**.

### 4. Access & Custom Domain
- Once status is **Running**, copy the **Default domain** HTTPS URL from the App Runner service overview.
- To attach a custom domain: go to the service's **Custom domains** tab → **Link domain** and add the CNAME records to your DNS provider.

---

## Option B: AWS Elastic Beanstalk (Docker, Single Instance)
1. Zip the project (excluding `node_modules`, `.git`, `frontend/dist`).
2. In **AWS Console → Elastic Beanstalk → Create application**, choose **Docker** platform and **Single instance (free tier eligible)** preset.
3. Upload the zip and set environment property `PORT=8080`.

---

## Estimated Cost & Cleanup
- **App Runner:** ~\$5–\$10/month for 1 provisioned instance (0.25 vCPU / 0.5 GB) if left running 24/7.
- **ECR:** \$0.10/GB/month for stored Docker images (a ~150 MB image is ~\$0.02/month).
- **Cleanup after demo:**
  1. Delete the **App Runner** service (or pause it to stop compute charges).
  2. Delete the **ECR repository** (`aws ecr delete-repository --repository-name shopmate-assistant --force --region <REGION>`).
  3. Delete any **CloudWatch** log groups created for `/aws/apprunner/shopmate-assistant/*`.
