-- ชุดเริ่มต้น เขียนขึ้นเพื่อฝึก ใช้เลขตัวเลือก 0 ถึง 3
do $$ declare s uuid; begin
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Listening','A1','Lunch at the café','Food and drink','Lunch at the café','Hi, Sam. Let''s have lunch at the new café by the park. I finish work at twelve, so let''s meet at twelve thirty. I want a cheese sandwich and some apple juice. I have a library class at two, so I can''t stay long.','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'Where does the speaker want to eat?','["At home","At school","At a café","At the library"]',2,'new café by the park คือร้านกาแฟข้างสวน'),
(s,1,'What time does work finish?','["12:00","12:30","1:30","2:00"]',0,'finish work at twelve คือเลิกงานเที่ยงตรง'),
(s,2,'When should Sam meet the speaker?','["At noon","At two","At one","At half past twelve"]',3,'twelve thirty ตรงกับ half past twelve'),
(s,3,'What will the speaker drink?','["Water","Apple juice","Coffee","Tea"]',1,'ผู้พูดเลือก apple juice หรือน้ำแอปเปิล'),
(s,4,'Why must the speaker leave early?','["To catch a bus","To see Sam","To go to a class","To make lunch"]',2,'I have a library class at two บอกว่ามีเรียนตอนบ่ายสอง');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Listening','A2','A weekend train trip','Travel','A weekend train trip','Here is an update for our trip to the science museum on Saturday. Our train leaves at eight fifteen. Please be at the station twenty minutes early. Bring your student card to get a cheaper ticket. The museum has a café, but it will be closed for repairs. Pack a lunch. The train back arrives here at five.','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'Where is the group going?','["To a museum","To a park","To a market","To a factory"]',0,'science museum คือพิพิธภัณฑ์วิทยาศาสตร์'),
(s,1,'When should students reach the station?','["8:35","8:15","7:55","7:35"]',2,'รถออก 8.15 น. ต้องไปก่อน 20 นาที จึงควรถึง 7.55 น.'),
(s,2,'How can students pay less?','["Travel on Friday","Buy online","Bring cash","Show a student card"]',3,'student card ใช้รับส่วนลดค่าตั๋ว'),
(s,3,'Why should students bring food?','["The train is late.","The café is being repaired.","The museum is expensive.","The group leaves at noon."]',1,'closed for repairs หมายถึงปิดซ่อม จึงต้องเตรียมอาหารไปเอง'),
(s,4,'What happens at five?','["The group gets back.","The train leaves for the museum.","The café opens.","The tour starts."]',0,'arrives here หมายถึงรถไฟกลับมาถึงสถานีต้นทาง');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Listening','B1','A group project update','Project meetings','A group project update','We had hoped to test our app with thirty volunteers this week. Unfortunately, half of them have exams. Instead of waiting until next month, we''ll run a smaller trial now and another after the holidays. Maya will interview users while I watch how they navigate. Please avoid giving hints, even if someone gets stuck. We need to find out which instructions are confusing.','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'What is the purpose of this message?','["To cancel the app","To advertise a product","To explain a revised testing plan","To recruit teachers"]',2,'ผู้พูดอธิบายว่าจะเปลี่ยนจากการทดสอบครั้งเดียวเป็นสองรอบ'),
(s,1,'How many volunteers are available this week?','["30","15","10","5"]',1,'จาก 30 คน มีสอบครึ่งหนึ่ง จึงเหลือ 15 คน'),
(s,2,'What will Maya do?','["Interview users","Design a logo","Fix the app","Write the instructions"]',0,'Maya will interview users ระบุงานของมายาโดยตรง'),
(s,3,'Why should observers avoid hints?','["To save paper","To finish early","To protect passwords","To identify unclear instructions"]',3,'คำใบ้อาจกลบปัญหาของคำสั่งที่ทำให้ผู้ใช้สับสน'),
(s,4,'When is the second trial planned?','["Before exams","After the holidays","Tomorrow","This afternoon"]',1,'another after the holidays หมายถึงทดสอบอีกครั้งหลังวันหยุด');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Listening','B2','Evaluating a pilot scheme','Research','Evaluating a pilot scheme','The headline figure, a twenty percent drop in car journeys, sounds impressive. Yet the cycling scheme was launched just as the largest campus car park closed for repairs. Without a comparison site, attributing the entire reduction to the scheme would be premature. I would keep the bicycles available, but postpone purchasing more until we have tracked travel habits for a term after the car park reopens.','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'What does the speaker question?','["The cost of repairs","The bike design","The size of the campus","The cause of the decline"]',3,'ผู้พูดสงสัยว่าจำนวนเที่ยวรถลดลงเพราะโครงการจริงทั้งหมดหรือไม่'),
(s,1,'What coincided with the launch?','["A parking closure","A new rail service","An exam period","A bus strike"]',0,'just as บ่งชี้ว่าสองเหตุการณ์เกิดขึ้นในเวลาใกล้กัน'),
(s,2,'Which feature is missing from the evaluation?','["A headline","A comparable location","A parking fee","A new bicycle"]',1,'without a comparison site คือไม่มีพื้นที่เปรียบเทียบ'),
(s,3,'What is the recommended short-term decision?','["End the project","Close the campus","Retain the current fleet","Double the fleet"]',2,'keep the bicycles available หมายถึงคงจักรยานที่มีไว้ให้ใช้ต่อ'),
(s,4,'Which finding would best support expansion?','["More repairs are planned.","The car park is expensive.","A supplier offers a discount.","Car use stays low after parking returns."]',3,'เมื่อเปิดลานจอดอีกครั้งแล้วยังใช้รถน้อยลง จะช่วยลดข้อสงสัยว่าผลมาจากการปิดลานจอด');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Grammar','A1','Verb to be','Basic verbs','Verb to be','','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'I ___ a first-year student.','["am","are","is","be"]',0,'ประธาน I ใช้ am ในปัจจุบัน'),
(s,1,'My classmates ___ in the lab now.','["am","is","are","be"]',2,'classmates เป็นพหูพจน์จึงใช้ are'),
(s,2,'___ your teacher from London?','["Are","Is","Am","Be"]',1,'your teacher เป็นเอกพจน์ ในประโยคคำถามย้าย Is ไว้หน้า'),
(s,3,'This book ___ very expensive.','["aren''t","am not","not be","isn''t"]',3,'This book เป็นเอกพจน์ ใช้ is not หรือ isn''t'),
(s,4,'You and I ___ on the same team.','["are","is","am","be"]',0,'You and I แทนด้วย we จึงใช้ are');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Grammar','A2','Past simple','Tenses','Past simple','','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'Last Friday we ___ a new project.','["start","starts","started","starting"]',2,'Last Friday เป็นอดีตที่จบแล้ว เติม ed หลัง start'),
(s,1,'She did not ___ the last bus.','["catch","caught","catches","catching"]',0,'หลัง did not ใช้กริยารูปพื้นฐาน'),
(s,2,'___ you see the announcement yesterday?','["Do","Does","Are","Did"]',3,'yesterday บอกอดีต คำถามใช้ Did ตามด้วยประธานและกริยารูปพื้นฐาน'),
(s,3,'Our teacher ___ us a map two days ago.','["give","gave","gives","giving"]',1,'two days ago บอกอดีต รูปอดีตของ give คือ gave'),
(s,4,'There ___ three people in the room last night.','["was","is","were","be"]',2,'three people เป็นพหูพจน์และ last night เป็นอดีตจึงใช้ were');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Grammar','B1','Subject–verb agreement','Sentence structure','Subject–verb agreement','','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'Each of the students ___ a notebook.','["have","has","having","to have"]',1,'ประธานหลัก Each เป็นเอกพจน์ ส่วน of the students เป็นส่วนขยาย'),
(s,1,'The list of workshop dates ___ on the website now.','["is","are","be","were"]',0,'คำนามหลักคือ list เอกพจน์ ไม่ต้องผันตาม dates'),
(s,2,'Neither the manager nor the assistants ___ available today.','["is","was","has","are"]',3,'เมื่อใช้ neither ... nor ให้ผันตามประธานที่ใกล้ที่สุดคือ assistants'),
(s,3,'Mathematics ___ my favourite subject this term.','["are","were","is","be"]',2,'ชื่อวิชา Mathematics ลงท้ายด้วย s แต่ใช้เป็นเอกพจน์'),
(s,4,'The number of applications ___ increased since May.','["have","has","are","were"]',1,'The number of เน้นจำนวนหนึ่งค่า จึงใช้ has increased');
insert into study.practice_sets(skill,level,title,category,topic,transcript,status) values ('Grammar','B2','Relative clauses','Complex sentences','Relative clauses','','published') returning id into s;
insert into study.questions(set_id,position,prompt,choices,correct,explanation) values
(s,0,'The engineer ___ design won the prize works here.','["who","which","whose","whom"]',2,'ต้องการแสดงความเป็นเจ้าของ design จึงใช้ whose'),
(s,1,'The report, ___ was published in May, contains a correction.','["which","that","what","where"]',0,'อนุประโยคไม่จำกัดความที่คั่นด้วยจุลภาคใช้ which แทนสิ่งของ'),
(s,2,'The colleague to ___ I sent the draft is on leave.','["whose","which","that","whom"]',3,'หลังบุพบท to ใช้ whom เมื่อแทนบุคคลที่เป็นกรรม'),
(s,3,'This is the laboratory ___ the prototype was tested.','["which","where","whose","what"]',1,'อนุประโยคมีประธานและกริยาครบ ต้องการคำบอกสถานที่เทียบกับ in which'),
(s,4,'The team rejected both plans, neither of ___ was affordable.','["them","that","which","what"]',2,'neither of which เชื่อมส่วนขยายกับ plans สองแผนที่กล่าวไว้ก่อนหน้า');
end $$;
