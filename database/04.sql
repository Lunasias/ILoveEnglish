-- ชุดเริ่มต้น เขียนขึ้นเพื่อฝึก ใช้เลขตัวเลือก 0 ถึง 3
do $$ declare s uuid; begin
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Listening','A1','Meeting a classmate','Campus life','Meeting a classmate','Hi, I''m Ella. I''m nineteen. I''m from Canada, but I live in Bangkok now. My English class starts at nine on Monday morning. We meet in room twelve, next to the library.','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'What is the speaker''s name?','["Emma","Ella","Anna","Lisa"]',1,'ผู้พูดแนะนำตัวว่า I''m Ella'),
(s,1,'How old is she?','["19","18","20","21"]',0,'nineteen คือ 19 ปี'),
(s,2,'Where is she from?','["Thailand","Japan","England","Canada"]',3,'from Canada บอกประเทศต้นทาง ส่วน Bangkok คือที่อยู่ปัจจุบัน'),
(s,3,'When does her class start?','["8 a.m.","9 p.m.","9 a.m.","10 a.m."]',2,'nine และ morning รวมกันเป็นเก้าโมงเช้า'),
(s,4,'Where is room twelve?','["Inside the library","Next to the library","Above the shop","Across from the park"]',1,'next to แปลว่าอยู่ติดกับ');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Listening','A2','Room changes','Campus life','Room changes','Hello, everyone. This is a message for the photography club. We booked room two hundred and four, but the meeting has been moved to room three hundred and ten. The air conditioner in the old room is broken. We''ll still start at three on Friday. Bring your camera. I''ll bring the batteries.','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'Who is the message for?','["The chess club","The photography club","The football team","The library staff"]',1,'photography club คือชมรมถ่ายภาพ'),
(s,1,'Why has the room changed?','["A broken air conditioner","A larger team","A new teacher","A power cut"]',0,'the air conditioner ... is broken แปลว่าเครื่องปรับอากาศเสีย'),
(s,2,'Where will the meeting take place?','["Room 204","Room 310","Room 214","Room 301"]',1,'คำว่า but ตามด้วย moved to บอกว่าเปลี่ยนจาก 204 ไป 310'),
(s,3,'When will the meeting begin?','["Thursday at three","Friday at four","Friday at three","Friday at ten"]',2,'still start at three on Friday ยืนยันว่าคงเวลาเดิม'),
(s,4,'What must members bring?','["Batteries","Lunch","A laptop","A camera"]',3,'Bring your camera เป็นคำขอให้สมาชิกนำกล้องมา');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Listening','B1','Campus announcements','Campus life','Campus announcements','The library will close at four this Friday, two hours earlier than usual, while electricians replace the lights. The reading room opposite the cafeteria will remain open until nine. Books due on Friday may be returned on Monday without a fine. If you prefer to return them on Friday evening, use the slot beside the main entrance.','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'What time does the library close this Friday?','["Noon","4 p.m.","6 p.m.","9 p.m."]',1,'close at four บอกเวลาปิดวันศุกร์นี้'),
(s,1,'What is the usual closing time?','["2 p.m.","4 p.m.","6 p.m.","9 p.m."]',2,'สี่โมงเย็นเร็วกว่าปกติสองชั่วโมง จึงปิดปกติหกโมงเย็น'),
(s,2,'Why is the library closing early?','["To install new lights","To clean the floors","To train staff","To count books"]',0,'electricians replace the lights คือช่างไฟเปลี่ยนไฟ'),
(s,3,'Where can students study at eight that evening?','["The main entrance","The closed library","The parking lot","The reading room"]',3,'ห้องอ่านหนังสือเปิดถึงสามทุ่ม'),
(s,4,'What happens if a book due Friday is returned on Monday?','["A double fee applies","There is no fine","The student loses access","It must be mailed"]',1,'without a fine หมายถึงไม่ถูกปรับ');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Listening','B2','Online lectures','Research','Online lectures','Students who watched lectures at double speed finished sooner. On an immediate test, their scores matched those of students who watched at normal speed. A week later, however, the faster group recalled fewer details. There is a catch. Participants chose their own playback speed, and we didn''t record how often they revised. Before blaming speed alone, we''d need a study that controls for those differences.','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'What was similar between the groups?','["The speed they chose","Their first test results","Their study time","Their revision habits"]',1,'scores matched บอกว่าคะแนนครั้งแรกใกล้เคียงกัน'),
(s,1,'What emerged a week later?','["The faster group remembered less detail","Everyone improved","The groups changed speed","The tests were cancelled"]',0,'recalled fewer details คือจำรายละเอียดได้น้อยลง'),
(s,2,'Why does the speaker say there is a catch?','["To announce a prize","To change the topic","To introduce a limitation","To praise the students"]',2,'a catch เกริ่นถึงข้อจำกัดในการแปลผล'),
(s,3,'Which information was missing?','["The first test scores","The lecture topic alone","The playback settings","How often participants reviewed"]',3,'didn''t record how often they revised คือไม่ได้บันทึกความถี่ในการทบทวน'),
(s,4,'What is the speaker''s position?','["Speed is the only cause","More controlled research is needed","Normal speed always fails","Tests cannot measure recall"]',1,'before blaming speed alone แสดงความระมัดระวังในการสรุปเหตุผล');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Grammar','A1','Present simple','Tenses','Present simple','','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'My sister _____ English every morning.','["study","studies","studying","to study"]',1,'My sister เป็นเอกพจน์ study เปลี่ยน y เป็น ies'),
(s,1,'I _____ a student.','["is","are","am","be"]',2,'I ใช้กับ am'),
(s,2,'They _____ to the library on Sundays.','["go","goes","going","to go"]',0,'ประธาน They ใช้กริยารูปพื้นฐาน'),
(s,3,'_____ Tom live near campus?','["Do","Is","Are","Does"]',3,'ประธาน Tom เป็นเอกพจน์ ใช้ Does ตามด้วย live'),
(s,4,'We don''t _____ coffee at night.','["drinks","drink","drinking","drank"]',1,'หลัง don''t ใช้กริยารูปพื้นฐาน');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Grammar','A2','Comparisons','Adjectives','Comparisons','','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'This room is _____ than mine.','["big","biggest","bigger","more big"]',2,'than ใช้เปรียบเทียบสองสิ่ง big เพิ่ม g แล้วตามด้วย er'),
(s,1,'That is the _____ building in town.','["tallest","tall","taller","most tall"]',0,'เปรียบเทียบกับทุกอาคารในเมืองใช้ขั้นสูงสุด'),
(s,2,'This quiz is as _____ as the last one.','["easier","easy","easiest","more easily"]',1,'as ... as ใช้คำคุณศัพท์รูปปกติ'),
(s,3,'Her new bag is _____ expensive than mine.','["most","much","many","more"]',3,'expensive เป็นคำหลายพยางค์จึงเติม more'),
(s,4,'Today I feel _____ than yesterday.','["good","best","better","wellest"]',2,'ขั้นกว่าของ good หรือ well คือ better');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Grammar','B1','Past simple','Tenses','Past simple','','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'We _____ our report last Friday.','["submit","submitted","have submitted","submitting"]',1,'last Friday ระบุเวลาในอดีตที่สิ้นสุดแล้ว'),
(s,1,'Did you _____ the lecture yesterday?','["attended","attending","attend","attends"]',2,'Did แสดงอดีตแล้ว กริยาหลักใช้รูปพื้นฐาน'),
(s,2,'I _____ my first laptop in 2022.','["bought","have bought","buy","have been buying"]',0,'in 2022 ระบุอดีตชัดเจน จึงใช้ bought'),
(s,3,'When I was ten, I _____ to school every day.','["have walked","walk","walking","walked"]',3,'กิจวัตรในช่วงวัยที่ผ่านไปแล้วใช้ Past Simple'),
(s,4,'The bus _____ not stop here yesterday.','["does","did","has","is"]',1,'yesterday ต้องใช้ did not ตามด้วย stop');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Grammar','B2','Past conditionals','Conditionals','Past conditionals','','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'If I _____ the alarm, I would have caught the train.','["heard","have heard","had heard","would hear"]',2,'เงื่อนไขสมมติในอดีตใช้ if ตามด้วย Past Perfect'),
(s,1,'Had she left earlier, she _____ the flight.','["would have caught","will catch","has caught","would catching"]',0,'Had she left เท่ากับ If she had left ผลสมมติใช้ would have ตามด้วยกริยาช่องสาม'),
(s,2,'If they had checked the map, they _____ lost yesterday.','["will not get","would not have got","did not get","do not get"]',1,'สมมติผลตรงข้ามอดีตใช้ would not have ตามด้วยกริยาช่องสาม'),
(s,3,'I would have called if my phone _____ out of power.','["does not run","would not run","has not run","had not run"]',3,'เหตุการณ์แบตหมดเกิดในอดีต เงื่อนไขปฏิเสธใช้ had not run'),
(s,4,'If we had saved the file, we could _____ it after the crash.','["recovering","recovered","have recovered","to recover"]',2,'ผลที่อาจเกิดในอดีตใช้ could have recovered');
end $$;
