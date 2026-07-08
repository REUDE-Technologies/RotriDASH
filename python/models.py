import uuid
from sqlalchemy import Column, String, Integer, BigInteger, Text, Boolean, DateTime, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from database import Base

class Organization(Base):
    __tablename__ = "organizations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(Text, nullable=False, unique=True)
    max_users = Column(Integer, nullable=False, default=50)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    profiles = relationship("Profile", back_populates="organization")

class Profile(Base):
    __tablename__ = "profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(Text, nullable=False, unique=True)
    password_hash = Column(Text, nullable=False)
    email_verified = Column(Boolean, nullable=False, default=True)
    full_name = Column(Text, nullable=False, default="")
    role = Column(Text, nullable=False, default="viewer")
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id", ondelete="SET NULL"), nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)
    profile_status = Column(Text, nullable=False, default="pending_setup")
    daily_report_quota = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)

    organization = relationship("Organization", back_populates="profiles")
    usage_events = relationship("UsageEvent", back_populates="user")
    files = relationship("FileMetadata", back_populates="user")
    reports = relationship("ReportMetadata", back_populates="user")

class UsageEvent(Base):
    __tablename__ = "usage_events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("profiles.id", ondelete="SET NULL"), nullable=True)
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id", ondelete="SET NULL"), nullable=True)
    event_type = Column(Text, nullable=False)
    event_metadata = Column("metadata", JSONB, nullable=False, default=dict)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    user = relationship("Profile", back_populates="usage_events")

class FileMetadata(Base):
    __tablename__ = "file_metadata"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("profiles.id", ondelete="SET NULL"), nullable=True)
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id", ondelete="SET NULL"), nullable=True)
    original_filename = Column(Text, nullable=False)
    storage_path = Column(Text, nullable=False, unique=True)
    file_size = Column(BigInteger, nullable=False)
    file_type = Column(Text, nullable=False)
    uploaded_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    user = relationship("Profile", back_populates="files")

class ReportMetadata(Base):
    __tablename__ = "report_metadata"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("profiles.id", ondelete="SET NULL"), nullable=True)
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id", ondelete="SET NULL"), nullable=True)
    report_name = Column(Text, nullable=False)
    pdf_storage_path = Column(Text, nullable=False, unique=True)
    csv_storage_path = Column(Text, nullable=True)
    source_file_id = Column(UUID(as_uuid=True), ForeignKey("file_metadata.id", ondelete="SET NULL"), nullable=True)
    generated_at = Column(DateTime(timezone=True), nullable=False)

    user = relationship("Profile", back_populates="reports")
    source_file = relationship("FileMetadata")

class ReportTemplate(Base):
    __tablename__ = "report_templates"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=True)
    name = Column(Text, nullable=False)
    description = Column(Text, nullable=False, default="")
    plot_data_source = Column(Text, nullable=False, default="Sorted performance table")
    throttle_aggregation = Column(JSONB, nullable=False, default=dict)
    saved_graphs = Column(JSONB, nullable=False, default=list)
    created_by = Column(Text, nullable=False, default="—")
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
