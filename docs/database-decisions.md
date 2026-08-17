# Campus Lost & Found Database Decisions

Tai lieu nay ghi cac quyet dinh database cho MVP design. Moi ADR ngan gom Decision, Reason, Consequence.

## ADR-001: Use one item_posts table for LOST and FOUND

Decision:

- Dung mot bang `item_posts` cho ca `LOST` va `FOUND`.
- Phan biet loai bai bang cot `post_type`.

Reason:

- Lost va found chia se phan lon field: category, location, event time, image, description, status, creator.
- Mot bang giup query feed/search/matching don gian hon so voi hai bang tach rieng.

Consequence:

- Mot so cot nhu `custody_type`, `custodian_user_id`, `storage_location_id` nullable vi chi phu hop voi `FOUND`.
- Service sau nay phai validate rule khac nhau theo `post_type`.

## ADR-002: Store enum values as VARCHAR

Decision:

- Khong dung PostgreSQL native enum.
- Java enum sau nay luu bang `VARCHAR` va map voi `EnumType.STRING`.

Reason:

- De thay doi enum qua application/migration don gian hon native enum.
- Tranh rui ro `EnumType.ORDINAL` lam hong du lieu khi sap xep enum thay doi.

Consequence:

- DB khong tu gioi han day du enum value neu chua them CHECK constraint.
- Application va test phai dam bao enum value hop le.

## ADR-003: Use adjacency-list self reference for locations

Decision:

- Dung bang `locations` voi `parent_id -> locations.id`.
- Mo hinh logic la `CAMPUS -> BUILDING -> FLOOR -> AREA`.

Reason:

- Adjacency list don gian, phu hop MVP va JPA mapping.
- Du kha nang mo rong cho campus/building/floor/area.

Consequence:

- Query cay sau co the can recursive CTE neu muon lay toan bo subtree.
- Service/Admin flow phai validate type order va chong cycle.
- De tranh trung sibling trong PostgreSQL, migration sau nay nen dung partial unique indexes cho root va non-root.

## ADR-004: Store only otp_hash

Decision:

- Bang `handovers` chi luu `otp_hash`.
- Khong tao cot `otp_code` va khong luu OTP plaintext.

Reason:

- OTP la secret ngan han dung de xac minh ban giao.
- Luu plaintext lam tang rui ro neu database bi lo.

Consequence:

- OTP chi co the hien thi mot lan luc tao.
- Verification phai hash input va so sanh voi `otp_hash`.
- Debug/admin UI khong duoc xem OTP goc.

## ADR-005: Flyway owns schema, Hibernate validates

Decision:

- Flyway se tao va thay doi schema.
- Hibernate chi chay validate mapping.

Reason:

- Migration co lich su ro rang, review duoc, lap lai duoc giua dev/test/prod.
- Tranh Hibernate tu update schema ngoai y muon.

Consequence:

- Khong dung `ddl-auto=create`, `create-drop`, hoac `update`.
- Neu Hibernate validate mismatch, sua migration hoac mapping, khong doi sang auto-update de ne loi.

## ADR-006: Do not hard-delete core business data

Decision:

- Khong hard delete du lieu nghiep vu cot loi trong flow thong thuong.
- Dung status, `is_active`, close/cancel/expire state de thay the.

Reason:

- Lost/found, claim va handover can dau vet khi co tranh chap.
- User/category/location da tham chieu khong nen bi xoa lam mat lich su.

Consequence:

- FK delete policy uu tien RESTRICT/NO ACTION.
- Admin feature sau nay can quy trinh deactivate/archive thay vi delete.
- Neu can purge vi privacy/legal, phai thiet ke rieng va audit ro rang.

## ADR-007: Keep private identifying information out of public API

Decision:

- `private_identifying_features`, claim private answers, evidence, reviewer notes, storage location va OTP hash la private/internal data.
- Public API sau nay chi tra cac field duoc phep nhu title, category, color, brand, public description, general location, event time va image public.

Reason:

- Private identifying information duoc dung de xac minh chu so huu.
- Neu public thong tin nay, nguoi khac co the dung de claim sai.

Consequence:

- Entity khong duoc tra truc tiep qua API.
- DTO/mapper/service phai loc du lieu theo role va context.
- Log/toString khong duoc chua secret hoac private verification data.
