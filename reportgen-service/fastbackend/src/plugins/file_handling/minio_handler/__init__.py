from datetime import datetime, timedelta

from minio import Minio
from minio.deleteobjects import DeleteObject
from dotenv import load_dotenv
import os
import logging
from uuid import uuid4
import glob

logger = logging.getLogger(__name__)
load_dotenv(verbose=True)
MINIO_HOST = os.getenv("MINIO_HOST")
MINIO_ACCESS_KEY = os.getenv("MINIO_ACCESS_KEY")
MINIO_SECRET_KEY = os.getenv("MINIO_SECRET_KEY")
MINIO_BUCKET_NAME = os.getenv("MINIO_BUCKET_NAME")


class MinioHandler:
    def __init__(self, bucket_name=MINIO_BUCKET_NAME, minio_url=MINIO_HOST, access_key=MINIO_ACCESS_KEY, secret_key=MINIO_SECRET_KEY):
        self.minio_url = MINIO_HOST
        self.access_key = MINIO_ACCESS_KEY
        self.secret_key = MINIO_SECRET_KEY
        self.bucket_name = bucket_name
        self.client = Minio(
            self.minio_url,
            access_key=self.access_key,
            secret_key=self.secret_key,
            secure=False,
        )
        self.make_bucket()

    def make_bucket(self) -> str:
        if not self.client.bucket_exists(self.bucket_name):
            logger.warning(f"Creating {self.bucket_name}")
            self.client.make_bucket(self.bucket_name)
        return self.bucket_name

    def presigned_get_object(self, bucket_name, object_name):
        # Request URL expired after 7 days
        url = self.client.presigned_get_object(
            bucket_name=bucket_name, object_name=object_name, expires=timedelta(
                days=7)
        )
        return url

    def check_file_name_exists(self, bucket_name, file_name):
        try:
            self.client.stat_object(
                bucket_name=bucket_name, object_name=file_name)
            return True
        except Exception as e:
            # Check if folder exits
            # Also avoid cases where 'folder/' instead of 'folder' was passed to file_name
            if os.path.basename(file_name):
                targetfile = os.path.basename(file_name)
                targetprefix = os.path.dirname(file_name)
            else:
                targetfile = os.path.basename(os.path.dirname(file_name))
                targetprefix = os.path.dirname(os.path.dirname(file_name))
            files = list(self.client.list_objects(
                bucket_name=self.bucket_name))
            files = [
                obj.object_name
                for obj in files
                if obj.is_dir and obj.object_name != "index"
            ]
            print("MINIO CHECK", file_name, ":",
                  targetprefix, targetfile, ":", files)
            return (targetfile + "/") in files

    def put_object(
        self, file_data, file_name, content_type, folder_name=None, add_prefix=False
    ):
        try:
            if add_prefix:
                datetime_prefix = datetime.now().strftime("%d-%m-%Y_%H-%M-%S")
                object_name = f"{datetime_prefix}_{file_name}"
            else:
                object_name = file_name
            if folder_name:
                object_name = folder_name + "/" + object_name
            _object_name = object_name
            while self.check_file_name_exists(
                bucket_name=self.bucket_name, file_name=_object_name
            ):
                _object_name = object_name + "_" + str(uuid4())
            object_name = _object_name
            self.client.put_object(
                bucket_name=self.bucket_name,
                object_name=object_name,
                data=file_data,
                content_type=content_type,
                length=-1,
                part_size=10 * 1024 * 1024,
            )
            url = self.presigned_get_object(
                bucket_name=self.bucket_name, object_name=object_name
            )
            data_file = {
                "bucket_name": self.bucket_name,
                "file_name": object_name,
                "url": url,
            }
            if folder_name:
                data_file["folder_name"] = folder_name
            return data_file
        except Exception as e:
            raise Exception(e)

    def put_object_in_new_folder(
        self, file_data, folder_name, file_name, content_type, add_prefix=False
    ):
        try:
            if add_prefix:
                datetime_prefix = datetime.now().strftime("%d-%m-%Y_%H-%M-%S")
                folder_name = f"{datetime_prefix}_{folder_name}"
            else:
                folder_name = folder_name
            _folder_name = folder_name
            while self.check_file_name_exists(
                bucket_name=self.bucket_name, file_name=_folder_name
            ):
                _folder_name = folder_name + "_" + str(uuid4())
            folder_name = _folder_name

            file_object_name = f"{folder_name}/{file_name}"
            self.client.put_object(
                bucket_name=self.bucket_name,
                object_name=file_object_name,
                data=file_data,
                content_type=content_type,
                length=-1,
                part_size=10 * 1024 * 1024,
            )
            url = self.presigned_get_object(
                bucket_name=self.bucket_name, object_name=folder_name
            )
            data_file = {
                "bucket_name": self.bucket_name,
                "file_name": file_name,
                "folder_name": folder_name,
                "url": url,
            }
            return data_file
        except Exception as e:
            raise Exception(e)

    def delete_folder(self, folderName: str):
        objects_to_delete = self.client.list_objects(
            self.bucket_name, prefix=folderName, recursive=True
        )
        objects_to_delete = [DeleteObject(x.object_name)
                             for x in objects_to_delete]
        errors = []
        for del_err in self.client.remove_objects(self.bucket_name, objects_to_delete):
            errors.append("Deletion Error: {}".format(del_err))
        if errors:
            raise Exception("\n".join(errors))

    def delete_object(self, objectName: str):
        return self.client.remove_object(self.bucket_name, objectName)

    def upload_local_directory_to_minio(self, local_path, minio_path):
        assert os.path.isdir(local_path)

        for local_file in glob.glob(local_path + "/**"):
            # Replace \ with / on Windows
            local_file = local_file.replace(os.sep, "/")
            if not os.path.isfile(local_file):
                self.upload_local_directory_to_minio(
                    local_file, minio_path + "/" + os.path.basename(local_file)
                )
            else:
                remote_path = os.path.join(
                    minio_path, local_file[1 + len(local_path):]
                )
                remote_path = remote_path.replace(
                    os.sep, "/"
                )  # Replace \ with / on Windows
                self.client.fput_object(
                    self.bucket_name, remote_path, local_file)
