import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Progress } from './components/ui/progress';
import { Separator } from './components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from './components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { 
  Building2, 
  TrendingUp, 
  Clock, 
  Mail, 
  Calendar, 
  Users, 
  Target, 
  Lightbulb,
  MessageSquare,
  FileText,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Send,
  Star,
  BookOpen
} from 'lucide-react';
import './App.css';

const App = () => {
  // State management
  const [currentView, setCurrentView] = useState('dashboard');
  const [applications, setApplications] = useState([]);
  const [dashboardData, setDashboardData] = useState({});
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [coachCards, setCoachCards] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newApplicationData, setNewApplicationData] = useState({
    job_title: '',
    company: '',
    job_description: '',
    job_url: '',
    location: '',
    salary_min: '',
    salary_max: ''
  });

  const API_BASE = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

  // Mock token for authentication
  const mockAuthToken = 'mock-jwt-token';

  const axiosConfig = {
    headers: {
      'Authorization': `Bearer ${mockAuthToken}`,
      'Content-Type': 'application/json'
    }
  };

  // Fetch data functions
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/api/dashboard`, axiosConfig);
      setDashboardData(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async (stage = null) => {
    try {
      setLoading(true);
      const params = stage ? { stage } : {};
      const response = await axios.get(`${API_BASE}/api/applications`, {
        ...axiosConfig,
        params
      });
      setApplications(response.data);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const createApplication = async () => {
    try {
      const response = await axios.post(`${API_BASE}/api/applications`, {
        ...newApplicationData,
        salary_min: parseInt(newApplicationData.salary_min) || null,
        salary_max: parseInt(newApplicationData.salary_max) || null
      }, axiosConfig);
      
      setApplications([response.data, ...applications]);
      setNewApplicationData({
        job_title: '',
        company: '',
        job_description: '',
        job_url: '',
        location: '',
        salary_min: '',
        salary_max: ''
      });
      return response.data;
    } catch (error) {
      console.error('Failed to create application:', error);
      throw error;
    }
  };

  const fetchApplicationDetails = async (applicationId) => {
    try {
      const [appResponse, eventsResponse, coachResponse] = await Promise.all([
        axios.get(`${API_BASE}/api/applications/${applicationId}`, axiosConfig),
        axios.get(`${API_BASE}/api/applications/${applicationId}/events`, axiosConfig),
        axios.get(`${API_BASE}/api/applications/${applicationId}/coach-cards`, axiosConfig)
      ]);
      
      setSelectedApplication(appResponse.data);
      setEvents(eventsResponse.data);
      setCoachCards(coachResponse.data);
    } catch (error) {
      console.error('Failed to fetch application details:', error);
    }
  };

  const calculateJobScore = async (applicationId) => {
    try {
      const mockCandidateProfile = {
        skills: ['JavaScript', 'React', 'Python', 'SQL'],
        years_experience: 3,
        current_title: 'Software Engineer',
        location: 'San Francisco, CA',
        salary_expectation: 120000
      };

      const mockJobDescription = {
        required_skills: ['JavaScript', 'React', 'Node.js'],
        preferred_skills: ['Python', 'AWS'],
        seniority_level: 'mid',
        required_experience: 3,
        location: 'San Francisco, CA',
        salary_min: 100000,
        salary_max: 130000,
        posted_date: new Date().toISOString()
      };

      const response = await axios.post(
        `${API_BASE}/api/applications/${applicationId}/score`,
        {
          candidate_profile: mockCandidateProfile,
          job_description: mockJobDescription,
          application_data: {}
        },
        axiosConfig
      );

      // Update the application with new score
      if (selectedApplication && selectedApplication.id === applicationId) {
        setSelectedApplication({
          ...selectedApplication,
          job_match_score: response.data.overall_score,
          score_explanation: response.data
        });
      }

      return response.data;
    } catch (error) {
      console.error('Failed to calculate job score:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchApplications();
  }, []);

  // Utility functions
  const getStageColor = (stage) => {
    const colors = {
      'draft': 'bg-gray-100 text-gray-800',
      'applied': 'bg-blue-100 text-blue-800',
      'recruiter': 'bg-yellow-100 text-yellow-800',
      'hiring_manager': 'bg-orange-100 text-orange-800',
      'panel': 'bg-purple-100 text-purple-800',
      'offer': 'bg-green-100 text-green-800',
      'closed': 'bg-red-100 text-red-800'
    };
    return colors[stage] || 'bg-gray-100 text-gray-800';
  };

  const getScoreColor = (score) => {
    if (score >= 65) return 'text-green-600';
    if (score >= 45) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Components
  const Navigation = () => (
    <div className="w-64 bg-slate-50 min-h-screen border-r border-gray-200 p-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Target className="h-8 w-8 text-blue-600" />
          Track My Hire
        </h1>
        <p className="text-sm text-slate-600 mt-1">AI-Powered Job Tracking</p>
      </div>
      
      <nav className="space-y-2">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
          { id: 'applications', label: 'Applications', icon: Building2 },
          { id: 'coaching', label: 'Coaching', icon: Lightbulb },
          { id: 'tools', label: 'AI Tools', icon: MessageSquare }
        ].map((item) => (
          <Button
            key={item.id}
            variant={currentView === item.id ? "default" : "ghost"}
            className="w-full justify-start"
            onClick={() => setCurrentView(item.id)}
          >
            <item.icon className="mr-2 h-4 w-4" />
            {item.label}
          </Button>
        ))}
      </nav>
    </div>
  );

  const DashboardView = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>
        <Button onClick={() => setCurrentView('applications')} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          New Application
        </Button>
      </div>

      {/* Stage Pipeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Application Pipeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            {Object.entries(dashboardData.stage_counts || {}).map(([stage, count]) => (
              <div key={stage} className="text-center p-4 rounded-lg border border-gray-200">
                <div className="text-2xl font-bold text-slate-800">{count}</div>
                <div className="text-sm text-slate-600 capitalize">{stage.replace('_', ' ')}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Applications */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(dashboardData.recent_applications || []).map((app) => (
              <div 
                key={app.id} 
                className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                onClick={() => {
                  setSelectedApplication(app);
                  fetchApplicationDetails(app.id);
                  setCurrentView('applications');
                }}
              >
                <div>
                  <h3 className="font-semibold text-slate-800">{app.job_title}</h3>
                  <p className="text-sm text-slate-600">{app.company}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={getStageColor(app.current_stage)}>
                    {app.current_stage.replace('_', ' ')}
                  </Badge>
                  {app.job_match_score > 0 && (
                    <div className={`text-sm font-medium ${getScoreColor(app.job_match_score)}`}>
                      {app.job_match_score}% match
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const ApplicationsView = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-800">Applications</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Add Application
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>New Job Application</DialogTitle>
              <DialogDescription>
                Add a new job application to track your progress.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="job_title">Job Title</Label>
                <Input
                  id="job_title"
                  value={newApplicationData.job_title}
                  onChange={(e) => setNewApplicationData({...newApplicationData, job_title: e.target.value})}
                  placeholder="Software Engineer"
                />
              </div>
              <div>
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  value={newApplicationData.company}
                  onChange={(e) => setNewApplicationData({...newApplicationData, company: e.target.value})}
                  placeholder="Google"
                />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newApplicationData.location}
                  onChange={(e) => setNewApplicationData({...newApplicationData, location: e.target.value})}
                  placeholder="San Francisco, CA"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="salary_min">Min Salary</Label>
                  <Input
                    id="salary_min"
                    type="number"
                    value={newApplicationData.salary_min}
                    onChange={(e) => setNewApplicationData({...newApplicationData, salary_min: e.target.value})}
                    placeholder="100000"
                  />
                </div>
                <div>
                  <Label htmlFor="salary_max">Max Salary</Label>
                  <Input
                    id="salary_max"
                    type="number"
                    value={newApplicationData.salary_max}
                    onChange={(e) => setNewApplicationData({...newApplicationData, salary_max: e.target.value})}
                    placeholder="130000"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="job_description">Job Description</Label>
                <Textarea
                  id="job_description"
                  value={newApplicationData.job_description}
                  onChange={(e) => setNewApplicationData({...newApplicationData, job_description: e.target.value})}
                  placeholder="Brief job description..."
                  rows={3}
                />
              </div>
              <Button onClick={createApplication} className="w-full">
                Add Application
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Applications List */}
      <div className="grid gap-4">
        {applications.map((app) => (
          <Card key={app.id} className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-slate-800">{app.job_title}</h3>
                    <Badge className={getStageColor(app.current_stage)}>
                      {app.current_stage.replace('_', ' ')}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-slate-600 mb-3">
                    <span className="flex items-center gap-1">
                      <Building2 className="h-4 w-4" />
                      {app.company}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {formatDate(app.created_at)}
                    </span>
                  </div>

                  {app.job_match_score > 0 && (
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className={`font-medium ${getScoreColor(app.job_match_score)}`}>
                          {app.job_match_score}% Job Match
                        </span>
                      </div>
                      <Progress value={app.job_match_score} className="flex-1 max-w-xs" />
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      fetchApplicationDetails(app.id);
                      setSelectedApplication(app);
                    }}
                  >
                    View Details
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => calculateJobScore(app.id)}
                  >
                    <Target className="h-4 w-4 mr-1" />
                    Score
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Application Details Modal */}
      {selectedApplication && (
        <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>{selectedApplication.job_title} at {selectedApplication.company}</DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="overview">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                <TabsTrigger value="coaching">Coaching</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Job Match Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {selectedApplication.job_match_score > 0 ? (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <div className={`text-3xl font-bold ${getScoreColor(selectedApplication.job_match_score)}`}>
                              {selectedApplication.job_match_score}%
                            </div>
                            <div className="text-sm text-slate-600">Overall Match</div>
                          </div>
                          <Progress value={selectedApplication.job_match_score} className="mb-4" />
                          
                          {selectedApplication.score_explanation?.top_features && (
                            <div className="space-y-2">
                              <div className="text-sm font-medium">Top Contributing Factors:</div>
                              {selectedApplication.score_explanation.top_features.map((feature, idx) => (
                                <div key={idx} className="text-sm">
                                  <div className="flex justify-between">
                                    <span className="capitalize">{feature.feature.replace('_', ' ')}</span>
                                    <span className="font-medium">{feature.contribution}</span>
                                  </div>
                                  <div className="text-xs text-slate-600">{feature.description}</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Target className="h-12 w-12 text-slate-300 mx-auto mb-2" />
                          <p className="text-slate-600 mb-3">No score calculated yet</p>
                          <Button onClick={() => calculateJobScore(selectedApplication.id)}>
                            Calculate Score
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Application Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span>Current Stage:</span>
                          <Badge className={getStageColor(selectedApplication.current_stage)}>
                            {selectedApplication.current_stage.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Last Activity:</span>
                          <span className="text-sm">{formatDate(selectedApplication.last_activity)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Applied:</span>
                          <span className="text-sm">
                            {selectedApplication.applied_date ? formatDate(selectedApplication.applied_date) : 'Not yet'}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="timeline" className="space-y-4">
                <div className="space-y-4">
                  {events.map((event, idx) => (
                    <div key={event.id} className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Mail className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{event.event_type}</h4>
                          <Badge variant="outline" className="text-xs">
                            {event.intent} ({(event.intent_confidence * 100).toFixed(0)}%)
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-600 mb-1">{event.subject}</p>
                        <p className="text-xs text-slate-500">{formatDate(event.processed_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="coaching" className="space-y-4">
                <div className="grid gap-4">
                  {coachCards.map((card) => (
                    <Card key={card.id}>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Lightbulb className="h-5 w-5 text-yellow-500" />
                          {card.title}
                        </CardTitle>
                        <CardDescription>{card.duration_minutes} minutes</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div>
                            <h5 className="font-medium mb-2">Action Items:</h5>
                            <ul className="list-disc list-inside space-y-1">
                              {card.actions.map((action, idx) => (
                                <li key={idx} className="text-sm text-slate-600">{action}</li>
                              ))}
                            </ul>
                          </div>
                          
                          {card.resources && card.resources.length > 0 && (
                            <div>
                              <h5 className="font-medium mb-2">Resources:</h5>
                              <div className="flex flex-wrap gap-2">
                                {card.resources.map((resource, idx) => (
                                  <Button key={idx} variant="outline" size="sm" asChild>
                                    <a href={resource.url} target="_blank" rel="noopener noreferrer">
                                      <BookOpen className="h-3 w-3 mr-1" />
                                      {resource.label}
                                    </a>
                                  </Button>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="mt-4"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Mark Complete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {coachCards.length === 0 && (
                    <div className="text-center py-8">
                      <Lightbulb className="h-12 w-12 text-slate-300 mx-auto mb-2" />
                      <p className="text-slate-600">No coaching recommendations yet</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );

  const CoachingView = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-slate-800">AI Coaching</h2>
      
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              Active Coaching Cards
            </CardTitle>
            <CardDescription>
              Personalized recommendations to improve your applications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Lightbulb className="h-12 w-12 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-600">Apply to jobs to get personalized coaching recommendations</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const AIToolsView = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-slate-800">AI Tools</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-blue-500" />
              Email Drafting
            </CardTitle>
            <CardDescription>
              AI-powered professional email templates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select email type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="check_in">Follow-up Check-in</SelectItem>
                  <SelectItem value="thank_you">Thank You Note</SelectItem>
                  <SelectItem value="scheduling_reply">Scheduling Reply</SelectItem>
                  <SelectItem value="offer_question">Offer Questions</SelectItem>
                </SelectContent>
              </Select>
              <Button className="w-full">
                <Send className="h-4 w-4 mr-2" />
                Generate Email
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-green-500" />
              Interview Prep
            </CardTitle>
            <CardDescription>
              Generate practice questions and talking points
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select interview stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recruiter">Recruiter Screen</SelectItem>
                  <SelectItem value="hiring_manager">Hiring Manager</SelectItem>
                  <SelectItem value="panel">Panel Interview</SelectItem>
                </SelectContent>
              </Select>
              <Button className="w-full">
                <BookOpen className="h-4 w-4 mr-2" />
                Generate Questions
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Main render
  return (
    <div className="flex min-h-screen bg-white">
      <Navigation />
      
      <main className="flex-1 p-8">
        {currentView === 'dashboard' && <DashboardView />}
        {currentView === 'applications' && <ApplicationsView />}
        {currentView === 'coaching' && <CoachingView />}
        {currentView === 'tools' && <AIToolsView />}
      </main>
    </div>
  );
};

export default App;