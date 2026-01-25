import { useState  , useEffect } from "react";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Card } from "../../ui/card";
import { Users, Mail, Phone, MapPin, Calendar, GraduationCap, UserCircle, Hash, Building2 } from "lucide-react";
import { Badge } from "../../ui/badge";

export default function StudentRegistration() {

  const [formData, setFormData] = useState({
    loginId: "",
    firstName: "",
    lastName: "",
    gender: "",
    deptName: "",
    yearOfEntry: "",
    role:"STU",
    degree: "",
    category: "",
    dateOfBirth: "",
    phone: "",
    address: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [student,setStudent] = useState("");
  const [ins,setIns] = useState("");
  const [admin, setadmin] = useState("");
  useEffect(() => {
    const fetchCount = async () => {
      const me = await fetch("/api/count").then((r) => r.json());
      setStudent(me.students);
      setIns(me.instructors);
      setadmin(me.admins);
    };
    fetchCount();
  }, []);
  
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError("");
    setSuccess("");


    try {
      const response = await fetch("/api/registeration", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to register student");
      }

      setSuccess(`Student registered successfully! Login ID: ${data.loginId}, Email: ${data.email}`);
      handleClear();
    } catch (err: any) {
      setError(err.message || "An error occurred while registering the student");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleClear = () => {
    setFormData({
      loginId: "",
      firstName: "",
      lastName: "",
      gender: "",
      deptName: "",
      yearOfEntry: "",
      role:"STU",
      degree: "",
      category: "",
      dateOfBirth: "",
      phone: "",
      address: "",
    });
    setError("");
    setSuccess("");
  };
  
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 ">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center ">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full mb-4 shadow-lg">
            <GraduationCap className="w-10 h-10 text-white" />                                      
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            Student Registration
          </h1>
          <p className="text-slate-600 text-lg">IIT Ropar - Academic Year 2023-24</p>
        </div>

        {/* Form Card */}
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <div className="p-8">
            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-800 font-medium">{success}</p>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            )}

            {/* Personal Information Section */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <UserCircle className="w-5 h-5 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Personal Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="loginId" className="text-slate-700 font-medium flex items-center gap-2">
                    <Hash className="w-4 h-4 text-purple-500" />
                    Login ID / Organization ID *
                  </Label>
                  <Input
                    id="loginId"
                    value={formData.loginId}
                    onChange={(e) => handleChange("loginId", e.target.value)}
                    placeholder="2023CSB1102"
                    className="border-slate-300 text-black focus:border-purple-500 focus:ring-purple-500"
                  />
                  <p className="text-xs text-slate-500">Email will be: {formData.loginId ? `${formData.loginId}@iitrpr.ac.in` : 'loginId@iitrpr.ac.in'}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-slate-700 font-medium">
                    First Name *
                  </Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleChange("firstName", e.target.value)}
                    placeholder="Aarav"
                    className="border-slate-300 text-black focus:border-purple-500 focus:ring-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-slate-700 font-medium">
                    Last Name *
                  </Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleChange("lastName", e.target.value)}
                    placeholder="Sharma"
                    className="border-slate-300 text-black focus:border-purple-500 focus:ring-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth" className="text-slate-700 font-medium flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-500" />
                    Date of Birth *
                  </Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                    className="border-slate-300 text-black focus:border-purple-500 focus:ring-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender" className=" text-black font-medium">
                    Gender *
                  </Label>
                  <Select value={formData.gender} onValueChange={(value) => handleChange("gender", value)}>
                    <SelectTrigger className="border-slate-300 text-slate-500 focus:border-purple-500 focus:ring-purple-500">
                      <SelectValue placeholder="Select gender" className="text-black" />
                    </SelectTrigger>
                    <SelectContent className="bg-black">
                      <SelectItem value="M">Male</SelectItem>
                      <SelectItem value="F">Female</SelectItem>
                      <SelectItem value="O">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category" className="text-slate-700 font-medium">
                    Category *
                  </Label>
                  <Select value={formData.category} onValueChange={(value) => handleChange("category", value)}>
                    <SelectTrigger className="border-slate-300 text-slate-500 focus:border-purple-500 focus:ring-purple-500">
                      <SelectValue placeholder="Select category" className="" />
                    </SelectTrigger>
                    <SelectContent className="bg-black">
                      <SelectItem value="GEN">General</SelectItem>
                      <SelectItem value="OBC">OBC</SelectItem>
                      <SelectItem value="SC">SC</SelectItem>
                      <SelectItem value="ST">ST</SelectItem>
                      <SelectItem value="EWS">EWS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Contact Information Section */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Phone className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Contact Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-slate-700 font-medium flex items-center gap-2">
                    <Phone className="w-4 h-4 text-blue-500" />
                    Phone Number *
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="+91-9876543210"
                    className="border-slate-300 text-black focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-slate-700 font-medium flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    Address *
                  </Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleChange("address", e.target.value)}
                    placeholder="Hostel-5, IIT Ropar"
                    className="border-slate-300 text-black focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Academic Information Section */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Building2 className="w-5 h-5 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Academic Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="deptName" className="text-slate-700 font-medium">
                    Department *
                  </Label>
                  <Select value={formData.deptName} onValueChange={(value) => handleChange("deptName", value)}>
                    <SelectTrigger className="border-slate-300 text-slate-500 focus:border-green-500 focus:ring-green-500">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent className="bg-black">
                      <SelectItem value="CSE">Computer Science & Engineering</SelectItem>
                      <SelectItem value="EE">Electrical Engineering</SelectItem>
                      <SelectItem value="ME">Mechanical Engineering</SelectItem>
                      <SelectItem value="CE">Civil Engineering</SelectItem>
                      <SelectItem value="CHE">Chemical Engineering</SelectItem>
                      <SelectItem value="MME">Metallurgical & Materials Engineering</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="degree" className="text-slate-700 font-medium">
                    Degree Program *
                  </Label>
                  <Select value={formData.degree} onValueChange={(value) => handleChange("degree", value)}>
                    <SelectTrigger className="border-slate-300 text-slate-500 focus:border-green-500 focus:ring-green-500">
                      <SelectValue placeholder="Select degree" />
                    </SelectTrigger>
                    <SelectContent className="bg-black">
                      <SelectItem value="BTech">B.Tech</SelectItem>
                      <SelectItem value="MTech">M.Tech</SelectItem>
                      <SelectItem value="PhD">PhD</SelectItem>
                      <SelectItem value="MSc">M.Sc</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="yearOfEntry" className="text-slate-700 font-medium">
                    Year of Entry *
                  </Label>
                  <Input
                    id="yearOfEntry"
                    type="text"
                    value={formData.yearOfEntry}
                    onChange={(e) => handleChange("yearOfEntry", e.target.value)}
                    placeholder="2023"
                    className="border-slate-300 text-black focus:border-green-500 focus:ring-green-500"
                  />
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end gap-4 pt-6 border-t border-slate-200">
              <Button
                onClick={handleClear}
                variant="outline"
                className="px-8 border-slate-300 hover:bg-slate-50"
                disabled={isSubmitting}
              >
                Clear Form
              </Button>
              <Button
                onClick={handleSubmit}
                className="px-8 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Registering..." : "Register Student"}
              </Button>
            </div>
          </div>
        </Card>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <Card className="p-4 bg-white/60 backdrop-blur-sm border-purple-200">
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Students</p>
                <p className="text-2xl font-bold text-slate-800">{student}</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-4 bg-white/60 backdrop-blur-sm border-blue-200">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <GraduationCap className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Instructors</p>
                <p className="text-2xl font-bold text-slate-800">{ins}</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-4 bg-white/60 backdrop-blur-sm border-green-200">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Building2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">administrators</p>
                <p className="text-2xl font-bold text-slate-800">{admin}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}