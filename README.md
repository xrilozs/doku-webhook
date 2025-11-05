# Webhook Dashboard - Express on Vercel

A complete webhook monitoring system built with Express.js and Supabase, designed to receive, store, and display webhook requests in real-time.

## 🚀 Features

- **Webhook Endpoint**: Receive and store webhook requests
- **Real-time Dashboard**: Monitor incoming requests with live updates
- **Database Storage**: All requests stored in Supabase PostgreSQL database
- **Pagination**: Efficient browsing through large numbers of logs
- **Detail View**: Modal popup to inspect full request details
- **Responsive Design**: Works on desktop and mobile devices
- **Auto-refresh**: Dashboard updates automatically every 30 seconds

## 📋 Prerequisites

- Node.js (v14 or higher)
- Supabase account and project
- Vercel account (for deployment)

## 🛠️ Setup Instructions

### 1. Database Setup

1. **Create Supabase Project**:
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note your project URL and anon key

2. **Create Database Table**:
   - Go to your Supabase dashboard → SQL Editor
   - Run the following SQL to create the `doku_log` table:
   ```sql
   CREATE TABLE doku_log (
     id SERIAL PRIMARY KEY,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     payload TEXT
   );
   ```

### 2. Environment Configuration

0. **Add env vaable on vercel or your server**
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key-here

1. **Update Supabase Configuration**:
   - Edit `database/supabase.js`
   - Replace the URL and key with your Supabase project credentials

### 3. Install Dependencies

```bash
npm install
```

### 4. Local Development

```bash
npm start
```

Visit `http://localhost:3000` to see the dashboard.

### 5. Deploy to Vercel

1. **Connect to Vercel**:
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Deploy**:
   ```bash
   vercel --prod
   ```

## 📡 Webhook Usage

### Endpoint
```
POST /webhook
```

### Example Request
```bash
curl -X POST https://your-app.vercel.app/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "12345",
    "action": "login",
    "timestamp": "2024-01-15T10:30:00Z"
  }'
```

### Response
```json
{
  "success": true,
  "message": "Webhook received and stored",
  "logId": 123,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## 🗄️ Database Schema

### doku_log Table
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key (auto-increment) |
| created_at | TIMESTAMP WITH TIME ZONE | Request timestamp (auto-generated) |
| payload | TEXT | Complete request data (stored as JSON string) |

## 📊 API Endpoints

### Get Logs (Paginated)
```
GET /api/logs?page=1&limit=10
```

### Get Log Detail
```
GET /api/logs/{id}
```

### Health Check
```
GET /healthz
```

## 🎨 Dashboard Features

- **Live Status Indicator**: Pulsing green dot shows webhook is active
- **Copy Webhook URL**: One-click copy of webhook endpoint
- **Real-time Logs**: Auto-refreshing table of all requests
- **Pagination**: Navigate through large datasets
- **Detail Modal**: Click "Detail" to see full request information
- **Responsive Design**: Works on all screen sizes

## 🔧 Customization

### Styling
- Edit `public/style.css` to customize the appearance
- Modify colors, fonts, and layout as needed

### Database
- Add new columns to the `doku_log` table
- Update the service layer in `services/dokuLogService.js`

### Webhook Processing
- Modify the webhook endpoint in `api/index.js`
- Add validation, filtering, or additional processing logic

## 🚨 Security Considerations

- **Row Level Security**: Enabled on the database table
- **Input Validation**: Consider adding request validation
- **Rate Limiting**: Implement rate limiting for production use
- **Authentication**: Add API key or JWT authentication if needed

## 📝 License

ISC License

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues or questions:
1. Check the Vercel logs for errors
2. Verify Supabase connection
3. Ensure database migration was run successfully