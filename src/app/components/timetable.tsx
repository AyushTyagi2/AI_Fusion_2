import React, { useState } from 'react';
import { Calendar, Clock, BookOpen, LogOut } from 'lucide-react';

const TimetablePage = () => {
  // Sample timetable data structure
  const [timetableData] = useState({
    monday: {
      "8-9": "Mathematics",
      "9-10": "Physics",
      "10-11": "Break",
      "11-12": "Computer Science",
      "12-1": "English",
      "1-2": "Lunch",
      "2-3": "Chemistry",
      "3-4": "Lab Session"
    },
    tuesday: {
      "8-9": "Database Systems",
      "9-10": "Algorithms",
      "10-11": "Break",
      "11-12": "Web Development",
      "12-1": "Software Engineering",
      "1-2": "Lunch",
      "2-3": "Machine Learning",
      "3-4": "Project Work"
    },
    wednesday: {
      "8-9": "Data Structures",
      "9-10": "Operating Systems",
      "10-11": "Break",
      "11-12": "Networks",
      "12-1": "Theory of Computation",
      "1-2": "Lunch",
      "2-3": "AI Fundamentals",
      "3-4": "Tutorial"
    },
    thursday: {
      "8-9": "Discrete Mathematics",
      "9-10": "Computer Architecture",
      "10-11": "Break",
      "11-12": "Compiler Design",
      "12-1": "Cloud Computing",
      "1-2": "Lunch",
      "2-3": "Cybersecurity",
      "3-4": "Lab Session"
    },
    friday: {
      "8-9": "Research Methodology",
      "9-10": "Seminar",
      "10-11": "Break",
      "11-12": "Elective - Blockchain",
      "12-1": "Professional Ethics",
      "1-2": "Lunch",
      "2-3": "Project Presentation",
      "3-4": ""
    }
  });

  const timeSlots = ["8-9", "9-10", "10-11", "11-12", "12-1", "1-2", "2-3", "3-4"];
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const getCardColor = (subject) => {
    if (!subject) return "bg-gray-50 border-gray-200";
    if (subject.toLowerCase().includes("break") || subject.toLowerCase().includes("lunch")) {
      return "bg-orange-50 border-orange-200";
    }
    if (subject.toLowerCase().includes("lab")) {
      return "bg-purple-50 border-purple-200";
    }
    return "bg-teal-50 border-teal-200";
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
       
        {/* Timetable Grid */}
        <div className="p-8">
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            {/* Time Header */}
            <div className="grid grid-cols-9 border-b bg-gray-50">
              <div className="p-4 font-semibold text-gray-700 border-r">Day/Time</div>
              {timeSlots.map((time) => (
                <div key={time} className="p-4 text-center font-semibold text-gray-700 border-r last:border-r-0">
                  <Clock className="w-4 h-4 inline mr-2" />
                  {time}
                </div>
              ))}
            </div>

            {/* Timetable Rows */}
            {days.map((day) => (
              <div key={day} className="grid grid-cols-9 border-b last:border-b-0">
                <div className="p-4 font-semibold text-gray-700 bg-gray-50 border-r flex items-center">
                  {day}
                </div>
                {timeSlots.map((time) => {
                  const subject = timetableData[day.toLowerCase()][time];
                  return (
                    <div key={`${day}-${time}`} className="p-2 border-r last:border-r-0">
                      {subject && (
                        <div className={`${getCardColor(subject)} rounded-lg p-3 h-full border-2 transition-all hover:shadow-md cursor-pointer`}>
                          <p className="text-sm font-medium text-gray-800 text-center">
                            {subject}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-6 flex gap-4 items-center">
            <span className="text-sm font-medium text-gray-700">Legend:</span>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-teal-50 border-2 border-teal-200 rounded"></div>
              <span className="text-sm text-gray-600">Classes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-50 border-2 border-purple-200 rounded"></div>
              <span className="text-sm text-gray-600">Lab Sessions</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-50 border-2 border-orange-200 rounded"></div>
              <span className="text-sm text-gray-600">Break/Lunch</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimetablePage;