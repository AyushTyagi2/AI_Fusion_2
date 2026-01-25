"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../components/ui/tabs";
import { Input } from "../../components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../components/ui/select";
import { Checkbox } from "../../components/ui/checkbox";

// ----- Move interface outside the component -----
interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
  description: string;
  offeringDepartment: string;
  session: string;
  section: string;
  slot: string;
  status: string;
  departments: string[];
  sections: string[];
  crediting: {
    degree: string;
    department: string;
    category: string;
    entryYear: string;
  }[];
}

export default function CourseOfferingDetailsPage() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);

  // Track selected crediting checkboxes
  const [selectedCreditIndexes, setSelectedCreditIndexes] = useState<number[]>([]);

  useEffect(() => {
    async function fetchCourse() {
      try {
        const res = await fetch(`/api/course/${id}`);
        const data = await res.json();
        setCourse(data);
      } catch (err) {
        console.error("Failed to fetch course", err);
      } finally {
        setLoading(false);
      }
    }

    fetchCourse();
  }, [id]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!course) return <div className="p-6">Course not found</div>;

  // Handler for crediting checkboxes
  function handleCreditSelect(idx: number, checked: boolean) {
    if (checked) {
      setSelectedCreditIndexes([...selectedCreditIndexes, idx]);
    } else {
      setSelectedCreditIndexes(selectedCreditIndexes.filter(i => i !== idx));
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Course Offering Details</h1>

      <Tabs defaultValue="main" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="main">Main</TabsTrigger>
          <TabsTrigger value="enrollments">Enrollments</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
        </TabsList>

        <TabsContent value="main">
          <Card className="mb-6">
            <CardContent className="grid grid-cols-2 gap-4 pt-6">
              {/* Course */}
              <div>
                <label className="text-sm">Course</label>
                <div className="flex gap-2">
                  <Input value={`${course.code} :: ${course.name}`} readOnly />
                  <Button variant="outline">Lookup</Button>
                </div>
              </div>

              {/* Offering Department */}
              <div>
                <label className="text-sm">Offering Department</label>
                <Select
                  value={course.offeringDepartment}
                  onValueChange={(value) => setCourse({ ...course, offeringDepartment: value })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {course.departments?.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Course Status */}
              <div>
                <label className="text-sm">Course Status</label>
                <Select
                  value={course.status}
                  onValueChange={(value) => setCourse({ ...course, status: value })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Enrolling">Enrolling</SelectItem>
                    <SelectItem value="Closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Section */}
              <div>
                <label className="text-sm">Section</label>
                <Select
                  value={course.section}
                  onValueChange={(value) => setCourse({ ...course, section: value })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {course.sections?.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Academic Session */}
              <div>
                <label className="text-sm">Academic Session</label>
                <Input
                  value={course.session}
                  onChange={(e) => setCourse({ ...course, session: e.target.value })}
                />
              </div>

              {/* Slot */}
              <div>
                <label className="text-sm">Slot</label>
                <Select
                  value={course.slot}
                  onValueChange={(value) => setCourse({ ...course, slot: value })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Lab">Lab Courses</SelectItem>
                    <SelectItem value="Theory">Theory</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Crediting Categorization */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between mb-4">
                <h2 className="text-lg font-medium">Crediting Categorization</h2>
                <Button variant="outline">Add</Button>
              </div>

              {course.crediting?.map((c, idx) => (
                <div key={idx} className="grid grid-cols-5 gap-4 items-center mb-2">
                  <Input value={c.degree} readOnly />
                  <Input value={c.department} readOnly />
                  <Input value={c.category} readOnly />
                  <Input value={c.entryYear} readOnly />
                  <Checkbox
                    checked={selectedCreditIndexes.includes(idx)}
                    onCheckedChange={(checked) => handleCreditSelect(idx, !!checked)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
