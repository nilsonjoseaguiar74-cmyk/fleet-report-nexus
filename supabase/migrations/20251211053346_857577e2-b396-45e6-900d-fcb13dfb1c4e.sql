-- Create storage bucket for incident files
INSERT INTO storage.buckets (id, name, public)
VALUES ('topbus', 'topbus', true);

-- Allow public read access to files
CREATE POLICY "Public read access for topbus"
ON storage.objects
FOR SELECT
USING (bucket_id = 'topbus');

-- Allow anyone to upload files (for incident reporting)
CREATE POLICY "Anyone can upload to topbus"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'topbus');

-- Allow anyone to update their uploads
CREATE POLICY "Anyone can update topbus files"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'topbus');

-- Allow anyone to delete files
CREATE POLICY "Anyone can delete topbus files"
ON storage.objects
FOR DELETE
USING (bucket_id = 'topbus');