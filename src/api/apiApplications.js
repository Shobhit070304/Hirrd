import supabaseClient, { supabaseUrl } from "@/utils/supabase";

// Appy for a job
export async function applyToJob(token, _, jobData) {
  const supabase = await supabaseClient(token);

  const random = Math.floor(Math.random() * 90000);
  const fileName = `resume-${random}-${jobData.candidate_id}`;

  const { error: storageError } = await supabase.storage
    .from("resumes")
    // Upload the resume to storage
    .upload(fileName, jobData.resume);

  if (storageError) {
    console.error("Error Uploading Resume : ", storageError);
    return null;
  }

  const resume = `${supabaseUrl}/storage/v1/object/public/resumes/${fileName}`;

  const { data, error } = await supabase
    .from("applications")
    .insert([{ ...jobData, resume }]);

  if (error) {
    console.error("Error Submitting Application : ", error);
    return null;
  }

  return data;
}

// Update application status
export async function updateApplicationStatus(token, { job_id }, status) {
  const supabase = await supabaseClient(token);

  const { data, error } = await supabase
    .from("applications")
    .update({ status })
    .eq("job_id", job_id)
    .select();

  if (error || data.length === 0) {
    console.error("Error Updating Application Status : ", error);
    return null;
  }

  return data;
}

// Fetch all applications for a candidate
export async function getApplications(token, { user_id }) {
  const supabase = await supabaseClient(token);

  const { data, error } = await supabase
    .from("applications")
    .select("*, job:jobs(title, company:companies(name))")
    .eq("candidate_id", user_id);

  if (error) {
    console.error("Error Fetching Application : ", error);
    return null;
  }

  return data;
}
