import React, { useEffect, useState } from 'react';
import { adminAPI } from '../utils/api';
import {
  FaBox,
  FaImages,
  FaUsers,
  FaBlog,
  FaEye,
  FaPlus,
  FaTrash,
  FaEdit,
  FaChartLine,
  FaCalendarAlt,
  FaFileAlt
} from 'react-icons/fa';

const Dashboard = () => {
  const [stats, setStats] = useState({
    products: 0,
    gallery: 0,
    team: 0,
    blogs: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [productsRes, galleryRes, teamRes, blogsRes] = await Promise.all([
        adminAPI.getProducts(),
        adminAPI.getGallery(),
        adminAPI.getTeam(),
        adminAPI.getBlogs()
      ]);

      console.log('Dashboard API responses:', { productsRes, galleryRes, teamRes, blogsRes });

      setStats({
        products: productsRes.data?.data?.products?.length || 0,
        gallery: galleryRes.data?.data?.gallery?.length || 0,
        team: teamRes.data?.data?.team?.length || 0,
        blogs: blogsRes.data?.data?.blogs?.length || 0
      });

      // Create recent activity from the data
      const activities = [];
      const addActivity = (items, type, nameField) => {
        items.slice(0, 3).forEach(item => {
          activities.push({
            id: `${type}-${item.id}`,
            type,
            title: item[nameField],
            time: item.created_at || new Date().toISOString(),
            action: 'created'
          });
        });
      };

      addActivity(productsRes.data?.data?.products || [], 'product', 'name');
      addActivity(galleryRes.data?.data?.gallery || [], 'gallery', 'description');
      addActivity(teamRes.data?.data?.team || [], 'team', 'name');
      addActivity(blogsRes.data?.data?.blogs || [], 'blog', 'title');

      // Sort by time and take recent 6
      activities.sort((a, b) => new Date(b.time) - new Date(a.time));
      setRecentActivity(activities.slice(0, 6));

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, color, bgColor }) => (
    <div className={`${bgColor} rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-90">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color} bg-white bg-opacity-20`}>
          <Icon className="text-2xl" />
        </div>
      </div>
    </div>
  );

  const QuickAction = ({ icon: Icon, title, onClick, color }) => (
    <button
      onClick={onClick}
      className={`${color} p-4 rounded-lg text-white font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105 flex items-center space-x-3`}
    >
      <Icon className="text-xl" />
      <span>{title}</span>
    </button>
  );

  const getActivityIcon = (type) => {
    switch (type) {
      case 'product': return FaBox;
      case 'gallery': return FaImages;
      case 'team': return FaUsers;
      case 'blog': return FaBlog;
      default: return FaFileAlt;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'product': return 'text-blue-600';
      case 'gallery': return 'text-green-600';
      case 'team': return 'text-purple-600';
      case 'blog': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-linear-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold mb-2">Welcome back, Admin! 👋</h1>
        <p className="text-blue-100 text-lg">Here's what's happening with your PCM Life Sciences platform today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={FaBox}
          title="Total Products"
          value={stats.products}
          color="text-blue-600"
          bgColor="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard
          icon={FaImages}
          title="Gallery Items"
          value={stats.gallery}
          color="text-green-600"
          bgColor="bg-gradient-to-br from-green-500 to-green-600"
        />
        <StatCard
          icon={FaUsers}
          title="Team Members"
          value={stats.team}
          color="text-purple-600"
          bgColor="bg-gradient-to-br from-purple-500 to-purple-600"
        />
        <StatCard
          icon={FaBlog}
          title="Blog Posts"
          value={stats.blogs}
          color="text-orange-600"
          bgColor="bg-gradient-to-br from-orange-500 to-orange-600"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <FaPlus className="mr-2 text-blue-600" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <QuickAction
            icon={FaBox}
            title="Add Product"
            onClick={() => window.location.hash = '#products'}
            color="bg-blue-600 hover:bg-blue-700"
          />
          <QuickAction
            icon={FaImages}
            title="Upload Gallery"
            onClick={() => window.location.hash = '#gallery'}
            color="bg-green-600 hover:bg-green-700"
          />
          <QuickAction
            icon={FaUsers}
            title="Add Team Member"
            onClick={() => window.location.hash = '#team'}
            color="bg-purple-600 hover:bg-purple-700"
          />
          <QuickAction
            icon={FaBlog}
            title="Write Blog"
            onClick={() => window.location.hash = '#blog'}
            color="bg-orange-600 hover:bg-orange-700"
          />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <FaCalendarAlt className="mr-2 text-blue-600" />
          Recent Activity
        </h2>
        <div className="space-y-4">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity) => {
              const Icon = getActivityIcon(activity.type);
              const colorClass = getActivityColor(activity.type);
              return (
                <div key={activity.id} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className={`p-2 rounded-full bg-gray-100 ${colorClass}`}>
                    <Icon className="text-lg" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">
                      {activity.title || `${activity.type} item`}
                    </p>
                    <p className="text-sm text-gray-500">
                      {activity.type.charAt(0).toUpperCase() + activity.type.slice(1)} {activity.action}
                      <span className="ml-2">
                        {new Date(activity.time).toLocaleDateString()}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-gray-500 text-center py-8">No recent activity</p>
          )}
        </div>
      </div>

      {/* System Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <FaChartLine className="mr-2 text-blue-600" />
            Content Overview
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Products Published</span>
              <span className="font-bold text-green-600">{stats.products}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Gallery Images</span>
              <span className="font-bold text-blue-600">{stats.gallery}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Team Members</span>
              <span className="font-bold text-purple-600">{stats.team}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Blog Articles</span>
              <span className="font-bold text-orange-600">{stats.blogs}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <FaEye className="mr-2 text-green-600" />
            Quick Stats
          </h2>
          <div className="space-y-4">
            <div className="text-center p-4 bg-linear-to-r from-green-50 to-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-800">{stats.products + stats.gallery + stats.team + stats.blogs}</p>
              <p className="text-sm text-gray-600">Total Content Items</p>
            </div>
            <div className="text-center p-4 bg-linear-to-r from-purple-50 to-pink-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-800">
                {Math.round((stats.blogs / Math.max(stats.products + stats.gallery + stats.team + stats.blogs, 1)) * 100)}%
              </p>
              <p className="text-sm text-gray-600">Content is Blog Posts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;